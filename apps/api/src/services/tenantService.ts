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
  userId: string;
  planId: string;
  email: string;
}

/**
 * Tenant offboarding data
 */
interface TenantOffboardingData {
  userId: string;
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
    const { userId, planId, email } = data;

    logger.info(`Starting tenant setup for user ${userId}`);

    // Generate schema name
    const schemaName = `tenant_user_${userId.replace(/-/g, '_')}`;

    // Start a transaction
    return prisma.$transaction(async (tx) => {
      // 1. Update user with tenant settings
      await tx.user.update({
        where: { id: userId },
        data: {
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
          userId,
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
          userId,
          quotaType: quotaType as QuotaType,
          limit,
          used: 0,
        })),
      });

      // 4. Set up feature flags based on plan
      const featureFlags = defaultFeatureFlags[planTier as keyof typeof defaultFeatureFlags] || defaultFeatureFlags.free;

      await tx.featureFlag.createMany({
        data: Object.entries(featureFlags).map(([name, isEnabled]) => ({
          userId,
          name,
          isEnabled: isEnabled as boolean,
        })),
      });

      // 5. Create audit log entry
      await tx.auditLog.create({
        data: {
          userId,
          action: 'TENANT_CREATED',
          resource: 'User',
          resourceId: userId,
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
          userId,
          planId,
          email,
        },
        {
          jobId: `provision-tenant-${userId}`,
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
            userId,
            email,
          },
        },
        {
          jobId: `welcome-email-${userId}`,
          removeOnComplete: true,
        }
      );

      logger.info(`Tenant setup successfully for user: ${userId}`);

      return {
        userId,
        subscriptionId: subscription.id,
      };
    });
  }

  /**
   * Complete tenant onboarding
   */
  async completeOnboarding(userId: string) {
    const log = tenantLogger(userId);
    log.info(`Completing onboarding for user ${userId}`);

    const tenantSettings = await prisma.tenantSettings.findUnique({
      where: { userId },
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
      where: { userId },
      data: { onboardingCompleted: true },
    });

    // Create audit log entry
    await prisma.auditLog.create({
      data: {
        userId,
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
    const { userId, reason } = data;

    const log = tenantLogger(userId);
    log.info(`Starting offboarding for user ${userId}`);

    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        tenantSettings: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (!user.tenantSettings) {
      throw new AppError('Tenant settings not found', 404);
    }

    // Update tenant settings
    await prisma.tenantSettings.update({
      where: { userId },
      data: {
        status: 'SUSPENDED',
        offboardingReason: reason,
        offboardingDate: new Date(),
      },
    });

    // Cancel active subscriptions
    await prisma.subscription.updateMany({
      where: {
        userId,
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
        userId,
        action: 'OFFBOARDING_STARTED',
        resource: 'TenantSettings',
        resourceId: user.tenantSettings.id,
        metadata: {
          reason,
        },
      },
    });

    // Queue offboarding job
    await queues[QueueName.TENANT_OFFBOARDING].add(
      'offboard-tenant',
      {
        userId,
        reason,
      },
      {
        jobId: `offboard-tenant-${userId}`,
        removeOnComplete: true,
      }
    );

    log.info('Offboarding started successfully');

    return { success: true };
  }

  /**
   * Complete tenant offboarding and archive tenant
   */
  async completeOffboarding(userId: string) {
    const log = tenantLogger(userId);
    log.info(`Completing offboarding for user ${userId}`);

    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        tenantSettings: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (!user.tenantSettings) {
      throw new AppError('Tenant settings not found', 404);
    }

    // Update tenant settings
    await prisma.tenantSettings.update({
      where: { userId },
      data: {
        status: 'ARCHIVED',
      },
    });

    // Create audit log entry
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'OFFBOARDING_COMPLETED',
        resource: 'TenantSettings',
        resourceId: user.tenantSettings.id,
      },
    });

    log.info('Offboarding completed successfully');

    return { success: true };
  }

  /**
   * Get tenant lifecycle status
   */
  async getTenantStatus(userId: string) {
    const tenantSettings = await prisma.tenantSettings.findUnique({
      where: { userId },
    });

    if (!tenantSettings) {
      throw new AppError('Tenant settings not found', 404);
    }

    // Get subscription info
    const subscription = await prisma.subscription.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        plan: true,
      },
    });

    // Get usage quotas
    const usageQuotas = await prisma.usageQuota.findMany({
      where: { userId },
    });

    // Get feature flags
    const featureFlags = await prisma.featureFlag.findMany({
      where: { userId },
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
        percentage: Number(quota.limit) > 0 ? Math.round((Number(quota.used) / Number(quota.limit)) * 100) : 0,
      })),
      featureFlags: featureFlags.reduce((acc, flag) => {
        acc[flag.name] = flag.isEnabled;
        return acc;
      }, {} as Record<string, boolean>),
    };
  }
}
