import { prisma } from '@demo-saas/database';
import { 
  TenantLifecycleStage, 
  QuotaType, 
  defaultQuotas, 
  defaultFeatureFlags 
} from '@demo-saas/config';
import { queues, QueueName } from '../queues';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

/**
 * Tenant onboarding data
 */
interface TenantOnboardingData {
  name: string;
  slug: string;
  userId: string;
  planId: string;
  email: string;
}

/**
 * Tenant offboarding data
 */
interface TenantOffboardingData {
  organizationId: string;
  reason?: string;
}

/**
 * Tenant service for managing tenant lifecycle
 */
export class TenantService {
  /**
   * Create a new tenant and start onboarding process
   */
  async createTenant(data: TenantOnboardingData) {
    const { name, slug, userId, planId, email } = data;
    
    logger.info(`Starting tenant creation for ${name} (${slug})`);
    
    // Check if slug is available
    const existingOrg = await prisma.organization.findUnique({
      where: { slug },
    });
    
    if (existingOrg) {
      throw new AppError('Organization slug already taken', 400);
    }
    
    // Generate schema name
    const schemaName = `tenant_${slug.replace(/-/g, '_')}`;
    
    // Start a transaction
    return prisma.$transaction(async (tx) => {
      // 1. Create organization
      const organization = await tx.organization.create({
        data: {
          name,
          slug,
          schemaName,
          organizationUsers: {
            create: {
              userId,
              role: 'OWNER',
            },
          },
          tenantSettings: {
            create: {
              status: 'ACTIVE',
              onboardingCompleted: false,
            },
          },
        },
      });
      
      // 2. Create subscription
      const subscription = await tx.subscription.create({
        data: {
          organizationId: organization.id,
          planId,
          status: 'TRIALING',
          startDate: new Date(),
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days trial
        },
      });
      
      // Get plan details
      const plan = await tx.plan.findUnique({
        where: { id: planId },
      });
      
      if (!plan) {
        throw new AppError('Invalid plan ID', 400);
      }
      
      // 3. Set up usage quotas based on plan
      const planTier = plan.name.toLowerCase();
      const quotas = defaultQuotas[planTier as keyof typeof defaultQuotas] || defaultQuotas.free;
      
      await tx.usageQuota.createMany({
        data: Object.entries(quotas).map(([quotaType, limit]) => ({
          organizationId: organization.id,
          quotaType: quotaType as QuotaType,
          limit,
          used: 0,
        })),
      });
      
      // 4. Set up feature flags based on plan
      const featureFlags = defaultFeatureFlags[planTier as keyof typeof defaultFeatureFlags] || defaultFeatureFlags.free;
      
      await tx.featureFlag.createMany({
        data: Object.entries(featureFlags).map(([name, isEnabled]) => ({
          organizationId: organization.id,
          name,
          isEnabled: isEnabled as boolean,
        })),
      });
      
      // 5. Create audit log entry
      await tx.auditLog.create({
        data: {
          organizationId: organization.id,
          userId,
          action: 'TENANT_CREATED',
          resource: 'Organization',
          resourceId: organization.id,
          metadata: {
            planId,
            trialEndsAt: subscription.trialEndsAt,
          },
        },
      });
      
      // Queue tenant provisioning job
      await queues[QueueName.TENANT_PROVISIONING].add(
        'provision-tenant',
        {
          tenantId: organization.slug,
          organizationId: organization.id,
          planId,
          email,
        },
        {
          jobId: `provision-tenant-${organization.id}`,
          removeOnComplete: true,
        }
      );
      
      // Queue welcome email job
      await queues[QueueName.EMAIL].add(
        'welcome-email',
        {
          to: email,
          subject: 'Welcome to Demo Website SaaS Platform',
          template: 'welcome',
          templateData: {
            name,
            organizationName: name,
          },
        },
        {
          jobId: `welcome-email-${organization.id}`,
          removeOnComplete: true,
        }
      );
      
      logger.info(`Tenant created successfully: ${organization.id} (${slug})`);
      
      return {
        organizationId: organization.id,
        slug: organization.slug,
        subscriptionId: subscription.id,
      };
    });
  }
  
  /**
   * Complete tenant onboarding
   */
  async completeOnboarding(organizationId: string) {
    const log = tenantLogger(organizationId);
    log.info(`Completing onboarding for tenant ${organizationId}`);
    
    const tenantSettings = await prisma.tenantSettings.findUnique({
      where: { organizationId },
    });
    
    if (!tenantSettings) {
      throw new AppError('Tenant settings not found', 404);
    }
    
    if (tenantSettings.onboardingCompleted) {
      log.info('Onboarding already completed');
      return { success: true };
    }
    
    // Update tenant settings
    await prisma.tenantSettings.update({
      where: { organizationId },
      data: { onboardingCompleted: true },
    });
    
    // Create audit log entry
    await prisma.auditLog.create({
      data: {
        organizationId,
        action: 'ONBOARDING_COMPLETED',
        resource: 'TenantSettings',
        resourceId: tenantSettings.id,
      },
    });
    
    log.info('Onboarding completed successfully');
    
    return { success: true };
  }
  
  /**
   * Start tenant offboarding process
   */
  async startOffboarding(data: TenantOffboardingData) {
    const { organizationId, reason } = data;
    
    const log = tenantLogger(organizationId);
    log.info(`Starting offboarding for tenant ${organizationId}`);
    
    // Get organization details
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        tenantSettings: true,
      },
    });
    
    if (!organization) {
      throw new AppError('Organization not found', 404);
    }
    
    if (!organization.tenantSettings) {
      throw new AppError('Tenant settings not found', 404);
    }
    
    // Update tenant settings
    await prisma.tenantSettings.update({
      where: { organizationId },
      data: {
        status: 'SUSPENDED',
        offboardingReason: reason,
        offboardingDate: new Date(),
      },
    });
    
    // Cancel active subscriptions
    await prisma.subscription.updateMany({
      where: {
        organizationId,
        status: { in: ['ACTIVE', 'TRIALING'] },
      },
      data: {
        status: 'CANCELED',
        canceledAt: new Date(),
      },
    });
    
    // Create audit log entry
    await prisma.auditLog.create({
      data: {
        organizationId,
        action: 'OFFBOARDING_STARTED',
        resource: 'TenantSettings',
        resourceId: organization.tenantSettings.id,
        metadata: {
          reason,
        },
      },
    });
    
    // Queue offboarding job
    await queues[QueueName.TENANT_OFFBOARDING].add(
      'offboard-tenant',
      {
        tenantId: organization.slug,
        organizationId,
        reason,
      },
      {
        jobId: `offboard-tenant-${organizationId}`,
        removeOnComplete: true,
      }
    );
    
    log.info('Offboarding started successfully');
    
    return { success: true };
  }
  
  /**
   * Complete tenant offboarding and archive tenant
   */
  async completeOffboarding(organizationId: string) {
    const log = tenantLogger(organizationId);
    log.info(`Completing offboarding for tenant ${organizationId}`);
    
    // Get organization details
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        tenantSettings: true,
      },
    });
    
    if (!organization) {
      throw new AppError('Organization not found', 404);
    }
    
    if (!organization.tenantSettings) {
      throw new AppError('Tenant settings not found', 404);
    }
    
    // Update tenant settings
    await prisma.tenantSettings.update({
      where: { organizationId },
      data: {
        status: 'ARCHIVED',
      },
    });
    
    // Create audit log entry
    await prisma.auditLog.create({
      data: {
        organizationId,
        action: 'OFFBOARDING_COMPLETED',
        resource: 'TenantSettings',
        resourceId: organization.tenantSettings.id,
      },
    });
    
    log.info('Offboarding completed successfully');
    
    return { success: true };
  }
  
  /**
   * Get tenant lifecycle status
   */
  async getTenantStatus(organizationId: string) {
    const tenantSettings = await prisma.tenantSettings.findUnique({
      where: { organizationId },
    });
    
    if (!tenantSettings) {
      throw new AppError('Tenant settings not found', 404);
    }
    
    // Get subscription info
    const subscription = await prisma.subscription.findFirst({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      include: {
        plan: true,
      },
    });
    
    // Get usage quotas
    const usageQuotas = await prisma.usageQuota.findMany({
      where: { organizationId },
    });
    
    // Get feature flags
    const featureFlags = await prisma.featureFlag.findMany({
      where: { organizationId },
    });
    
    return {
      status: tenantSettings.status,
      onboardingCompleted: tenantSettings.onboardingCompleted,
      offboardingDate: tenantSettings.offboardingDate,
      offboardingReason: tenantSettings.offboardingReason,
      subscription: subscription ? {
        id: subscription.id,
        status: subscription.status,
        plan: subscription.plan.name,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
        trialEndsAt: subscription.trialEndsAt,
      } : null,
      usageQuotas: usageQuotas.map(quota => ({
        type: quota.quotaType,
        limit: quota.limit,
        used: quota.used,
        percentage: quota.limit > 0 ? Math.round((quota.used / quota.limit) * 100) : 0,
      })),
      featureFlags: featureFlags.reduce((acc, flag) => {
        acc[flag.name] = flag.isEnabled;
        return acc;
      }, {} as Record<string, boolean>),
    };
  }
}
