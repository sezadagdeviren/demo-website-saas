import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { featureFlags } from '@demo-saas/config';
import IORedis from 'ioredis';
import { env } from '@demo-saas/config';

/**
 * Feature flag service for tenant-specific feature control
 */
export class FeatureFlagService {
  private redis: IORedis;
  private readonly CACHE_PREFIX = 'feature_flags:';
  private readonly CACHE_TTL = 5 * 60; // 5 minutes

  constructor() {
    this.redis = new IORedis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
    });
  }

  /**
   * Check if a feature is enabled for a tenant
   */
  async isFeatureEnabled(userId: string, featureName: string): Promise<boolean> {
    const log = tenantLogger(userId);

    try {
      // Check cache first
      const cacheKey = `${this.CACHE_PREFIX}${userId}:${featureName}`;
      const cached = await this.redis.get(cacheKey);

      if (cached !== null) {
        return cached === 'true';
      }

      // Get from database
      const featureFlag = await prisma.featureFlag.findUnique({
        where: {
          userId_name: {
            userId,
            name: featureName,
          },
        },
      });

      const isEnabled = featureFlag?.isEnabled || false;

      // Cache the result
      await this.redis.setex(cacheKey, this.CACHE_TTL, isEnabled.toString());

      log.debug(`Feature flag checked: ${featureName} = ${isEnabled}`);

      return isEnabled;
    } catch (error) {
      log.error(`Error checking feature flag ${featureName}:`, error as any);
      // Fail safe - return false for unknown features
      return false;
    }
  }

  /**
   * Enable a feature for a tenant
   */
  async enableFeature(userId: string, featureName: string): Promise<void> {
    const log = tenantLogger(userId);

    try {
      await prisma.featureFlag.upsert({
        where: {
          userId_name: {
            userId,
            name: featureName,
          },
        },
        update: {
          isEnabled: true,
        },
        create: {
          userId,
          name: featureName,
          isEnabled: true,
        },
      });

      // Clear cache
      await this.clearFeatureCache(userId, featureName);

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'FEATURE_ENABLED',
          resource: 'FeatureFlag',
          resourceId: featureName,
          metadata: {
            featureName,
          },
        },
      });

      log.info(`Feature enabled: ${featureName}`);
    } catch (error) {
      log.error(`Error enabling feature ${featureName}:`, error as any);
      throw new AppError('Failed to enable feature', 500);
    }
  }

  /**
   * Disable a feature for a tenant
   */
  async disableFeature(userId: string, featureName: string): Promise<void> {
    const log = tenantLogger(userId);

    try {
      await prisma.featureFlag.upsert({
        where: {
          userId_name: {
            userId,
            name: featureName,
          },
        },
        update: {
          isEnabled: false,
        },
        create: {
          userId,
          name: featureName,
          isEnabled: false,
        },
      });

      // Clear cache
      await this.clearFeatureCache(userId, featureName);

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'FEATURE_DISABLED',
          resource: 'FeatureFlag',
          resourceId: featureName,
          metadata: {
            featureName,
          },
        },
      });

      log.info(`Feature disabled: ${featureName}`);
    } catch (error) {
      log.error(`Error disabling feature ${featureName}:`, error as any);
      throw new AppError('Failed to disable feature', 500);
    }
  }

  /**
   * Get all feature flags for a tenant
   */
  async getFeatureFlags(userId: string): Promise<Record<string, boolean>> {
    const log = tenantLogger(userId);

    try {
      // Check cache first
      const cacheKey = `${this.CACHE_PREFIX}${userId}:all`;
      const cached = await this.redis.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      // Get from database
      const featureFlags = await prisma.featureFlag.findMany({
        where: { userId },
      });

      const flags = featureFlags.reduce((acc, flag) => {
        acc[flag.name] = flag.isEnabled;
        return acc;
      }, {} as Record<string, boolean>);

      // Cache the result
      await this.redis.setex(cacheKey, this.CACHE_TTL, JSON.stringify(flags));

      log.debug(`Retrieved ${featureFlags.length} feature flags`);

      return flags;
    } catch (error) {
      log.error('Error getting feature flags:', error as any);
      throw new AppError('Failed to get feature flags', 500);
    }
  }

  /**
   * Set multiple feature flags at once
   */
  async setFeatureFlags(
    userId: string,
    flags: Record<string, boolean>
  ): Promise<void> {
    const log = tenantLogger(userId);

    try {
      const operations = Object.entries(flags).map(([name, isEnabled]) =>
        prisma.featureFlag.upsert({
          where: {
            userId_name: {
              userId,
              name,
            },
          },
          update: {
            isEnabled,
          },
          create: {
            userId,
            name,
            isEnabled,
          },
        })
      );

      await Promise.all(operations);

      // Clear cache
      await this.clearAllFeatureCache(userId);

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'FEATURE_FLAGS_UPDATED',
          resource: 'FeatureFlag',
          metadata: {
            flags,
          },
        },
      });

      log.info(`Updated ${Object.keys(flags).length} feature flags`);
    } catch (error) {
      log.error('Error setting feature flags:', error as any);
      throw new AppError('Failed to set feature flags', 500);
    }
  }

  /**
   * Get available feature flags
   */
  getAvailableFeatures(): Record<string, string> {
    return {
      [featureFlags.AI_CONTENT_GENERATION]: 'AI Content Generation',
      [featureFlags.SOCIAL_MEDIA_INTEGRATION]: 'Social Media Integration',
      [featureFlags.ADVANCED_ANALYTICS]: 'Advanced Analytics',
      [featureFlags.SEO_TOOLS]: 'SEO Tools',
      [featureFlags.MULTI_LANGUAGE]: 'Multi-Language Support',
      [featureFlags.CUSTOM_DOMAIN]: 'Custom Domain',
    };
  }

  /**
   * Check if tenant has access to a feature based on their plan
   */
  async checkFeatureAccess(userId: string, featureName: string): Promise<{
    hasAccess: boolean;
    reason?: string;
  }> {
    const log = tenantLogger(userId);

    try {
      // Get user's subscription
      const subscription = await prisma.subscription.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: { plan: true },
      });

      if (!subscription) {
        return {
          hasAccess: false,
          reason: 'No active subscription',
        };
      }

      // Check if feature is enabled
      const isEnabled = await this.isFeatureEnabled(userId, featureName);

      if (!isEnabled) {
        return {
          hasAccess: false,
          reason: 'Feature not enabled for this tenant',
        };
      }

      // Check plan-based access
      const planTier = subscription.plan.name.toLowerCase();
      const hasPlanAccess = this.checkPlanFeatureAccess(planTier, featureName);

      if (!hasPlanAccess) {
        return {
          hasAccess: false,
          reason: `Feature not available in ${planTier} plan`,
        };
      }

      return { hasAccess: true };
    } catch (error) {
      log.error(`Error checking feature access for ${featureName}:`, error as any);
      return {
        hasAccess: false,
        reason: 'Error checking feature access',
      };
    }
  }

  /**
   * Check if a plan supports a feature
   */
  private checkPlanFeatureAccess(planTier: string, featureName: string): boolean {
    const planFeatures: Record<string, string[]> = {
      free: [featureFlags.CUSTOM_DOMAIN],
      pro: [
        featureFlags.CUSTOM_DOMAIN,
        featureFlags.SOCIAL_MEDIA_INTEGRATION,
        featureFlags.ADVANCED_ANALYTICS,
        featureFlags.SEO_TOOLS,
      ],
      business: [
        featureFlags.CUSTOM_DOMAIN,
        featureFlags.AI_CONTENT_GENERATION,
        featureFlags.SOCIAL_MEDIA_INTEGRATION,
        featureFlags.ADVANCED_ANALYTICS,
        featureFlags.SEO_TOOLS,
        featureFlags.MULTI_LANGUAGE,
      ],
    };

    const features = planFeatures[planTier] || [];
    return features.includes(featureName);
  }

  /**
   * Get feature usage statistics
   */
  async getFeatureUsageStats(userId: string): Promise<{
    enabledFeatures: string[];
    availableFeatures: string[];
    usagePercentage: number;
  }> {
    try {
      const enabledFlags = await this.getFeatureFlags(userId);
      const availableFeatures = Object.keys(this.getAvailableFeatures());
      const enabledFeatures = Object.keys(enabledFlags).filter(
        flag => enabledFlags[flag]
      );

      const usagePercentage = availableFeatures.length > 0
        ? Math.round((enabledFeatures.length / availableFeatures.length) * 100)
        : 0;

      return {
        enabledFeatures,
        availableFeatures,
        usagePercentage,
      };
    } catch (error) {
      logger.error(`Error getting feature usage stats for ${userId}:`, error as any);
      return {
        enabledFeatures: [],
        availableFeatures: [],
        usagePercentage: 0,
      };
    }
  }

  /**
   * Clear feature flag cache
   */
  private async clearFeatureCache(userId: string, featureName: string): Promise<void> {
    try {
      const keys = [
        `${this.CACHE_PREFIX}${userId}:${featureName}`,
        `${this.CACHE_PREFIX}${userId}:all`,
      ];

      await this.redis.del(...keys);
    } catch (error) {
      logger.error('Error clearing feature cache:', error as any);
    }
  }

  /**
   * Clear all feature flag cache for a tenant
   */
  private async clearAllFeatureCache(userId: string): Promise<void> {
    try {
      const pattern = `${this.CACHE_PREFIX}${userId}:*`;
      const keys = await this.redis.keys(pattern);

      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    } catch (error) {
      logger.error('Error clearing all feature cache:', error as any);
    }
  }

  /**
   * Middleware to check feature access
   */
  createFeatureMiddleware(featureName: string) {
    return async (req: any, res: any, next: any) => {
      try {
        const userId = req.userId;

        if (!userId) {
          return res.status(400).json({ error: 'User ID required' });
        }

        const { hasAccess, reason } = await this.checkFeatureAccess(userId, featureName);

        if (!hasAccess) {
          return res.status(403).json({
            error: 'Feature not available',
            reason,
            feature: featureName,
          });
        }

        next();
      } catch (error) {
        logger.error(`Error in feature middleware for ${featureName}:`, error as any);
        return res.status(500).json({ error: 'Internal server error' });
      }
    };
  }

  /**
   * Close Redis connection
   */
  async close(): Promise<void> {
    await this.redis.quit();
  }
}
