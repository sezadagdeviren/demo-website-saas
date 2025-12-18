import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { QuotaType } from '@demo-saas/config';
import IORedis from 'ioredis';
import { env } from '@demo-saas/config';

/**
 * Usage tracking service for monitoring tenant resource consumption
 */
export class UsageTrackingService {
  private redis: IORedis;
  private readonly USAGE_PREFIX = 'usage:';
  private readonly QUOTA_PREFIX = 'quota:';
  private readonly METRICS_TTL = 24 * 60 * 60; // 24 hours

  constructor() {
    this.redis = new IORedis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
    });
  }

  /**
   * Track API call usage
   */
  async trackApiCall(organizationId: string, endpoint: string, responseTime: number) {
    const log = tenantLogger(organizationId);

    try {
      const key = `${this.USAGE_PREFIX}${organizationId}:api_calls`;
      const today = new Date().toISOString().split('T')[0];
      const hour = new Date().getHours();

      // Increment daily API calls
      await this.redis.hincrby(`${key}:${today}`, 'total', 1);

      // Increment hourly API calls
      await this.redis.hincrby(`${key}:${today}:${hour}`, 'total', 1);

      // Track response time
      await this.redis.lpush(`${key}:${today}:response_times`, responseTime);

      // Keep only last 1000 response times
      await this.redis.ltrim(`${key}:${today}:response_times`, 0, 999);

      // Track by endpoint
      await this.redis.hincrby(`${key}:${today}:endpoints`, endpoint, 1);

      // Set TTL
      await this.redis.expire(`${key}:${today}`, this.METRICS_TTL);
      await this.redis.expire(`${key}:${today}:${hour}`, this.METRICS_TTL);
      await this.redis.expire(`${key}:${today}:response_times`, this.METRICS_TTL);
      await this.redis.expire(`${key}:${today}:endpoints`, this.METRICS_TTL);

      // Update database quota
      await this.updateQuotaUsage(organizationId, QuotaType.API_CALLS, 1);

      log.debug(`API call tracked for ${endpoint}`, { responseTime });
    } catch (error) {
      log.error('Error tracking API call:', error as any);
      // Don't throw error as this is not critical
    }
  }

  /**
   * Track storage usage
   */
  async trackStorageUsage(organizationId: string, bytes: number, operation: 'add' | 'remove') {
    const log = tenantLogger(organizationId);

    try {
      const key = `${this.USAGE_PREFIX}${organizationId}:storage`;
      const today = new Date().toISOString().split('T')[0];

      if (operation === 'add') {
        await this.redis.hincrby(`${key}:${today}`, 'bytes', bytes);
      } else {
        await this.redis.hincrby(`${key}:${today}`, 'bytes', -bytes);
      }

      // Set TTL
      await this.redis.expire(`${key}:${today}`, this.METRICS_TTL);

      // Update database quota
      await this.updateQuotaUsage(organizationId, QuotaType.STORAGE, operation === 'add' ? bytes : -bytes);

      log.debug(`Storage usage tracked: ${operation} ${bytes} bytes`);
    } catch (error) {
      log.error('Error tracking storage usage:', error as any);
    }
  }

  /**
   * Track bandwidth usage
   */
  async trackBandwidthUsage(organizationId: string, bytes: number) {
    const log = tenantLogger(organizationId);

    try {
      const key = `${this.USAGE_PREFIX}${organizationId}:bandwidth`;
      const today = new Date().toISOString().split('T')[0];

      await this.redis.hincrby(`${key}:${today}`, 'bytes', bytes);

      // Set TTL
      await this.redis.expire(`${key}:${today}`, this.METRICS_TTL);

      // Update database quota
      await this.updateQuotaUsage(organizationId, QuotaType.BANDWIDTH, bytes);

      log.debug(`Bandwidth usage tracked: ${bytes} bytes`);
    } catch (error) {
      log.error('Error tracking bandwidth usage:', error as any);
    }
  }

  /**
   * Track transaction usage
   */
  async trackTransactionUsage(organizationId: string, transactionType: string) {
    const log = tenantLogger(organizationId);

    try {
      const key = `${this.USAGE_PREFIX}${organizationId}:transactions`;
      const today = new Date().toISOString().split('T')[0];

      await this.redis.hincrby(`${key}:${today}`, 'total', 1);
      await this.redis.hincrby(`${key}:${today}:types`, transactionType, 1);

      // Set TTL
      await this.redis.expire(`${key}:${today}`, this.METRICS_TTL);

      // Update database quota
      await this.updateQuotaUsage(organizationId, QuotaType.TRANSACTIONS, 1);

      log.debug(`Transaction usage tracked: ${transactionType}`);
    } catch (error) {
      log.error('Error tracking transaction usage:', error as any);
    }
  }

  /**
   * Update quota usage in database
   */
  private async updateQuotaUsage(organizationId: string, quotaType: QuotaType, increment: number) {
    try {
      await prisma.usageQuota.updateMany({
        where: {
          organizationId,
          quotaType,
        },
        data: {
          used: {
            increment: increment,
          },
        },
      });
    } catch (error) {
      logger.error(`Error updating quota usage for ${organizationId}:`, error as any);
    }
  }

  /**
   * Get current usage for an organization
   */
  async getCurrentUsage(organizationId: string) {
    const log = tenantLogger(organizationId);

    try {
      // Get usage from database
      const quotas = await prisma.usageQuota.findMany({
        where: { organizationId },
      });

      const usage = quotas.reduce((acc, quota) => {
        acc[quota.quotaType] = {
          limit: quota.limit,
          used: quota.used,
          percentage: Number(quota.limit) > 0 ? Math.round((Number(quota.used) / Number(quota.limit)) * 100) : 0,
        };
        return acc;
      }, {} as Record<string, any>);

      // Get detailed metrics from Redis
      const today = new Date().toISOString().split('T')[0];
      const apiKey = `${this.USAGE_PREFIX}${organizationId}:api_calls:${today}`;
      const storageKey = `${this.USAGE_PREFIX}${organizationId}:storage:${today}`;
      const bandwidthKey = `${this.USAGE_PREFIX}${organizationId}:bandwidth:${today}`;
      const transactionKey = `${this.USAGE_PREFIX}${organizationId}:transactions:${today}`;

      const [apiMetrics, storageMetrics, bandwidthMetrics, transactionMetrics] = await Promise.all([
        this.redis.hgetall(apiKey),
        this.redis.hgetall(storageKey),
        this.redis.hgetall(bandwidthKey),
        this.redis.hgetall(transactionKey),
      ]);

      return {
        quotas: usage,
        metrics: {
          apiCalls: {
            total: parseInt(apiMetrics.total || '0'),
            endpoints: apiMetrics.endpoints ? JSON.parse(apiMetrics.endpoints) : {},
            averageResponseTime: await this.getAverageResponseTime(organizationId, today),
          },
          storage: {
            bytes: parseInt(storageMetrics.bytes || '0'),
            formatted: this.formatBytes(parseInt(storageMetrics.bytes || '0')),
          },
          bandwidth: {
            bytes: parseInt(bandwidthMetrics.bytes || '0'),
            formatted: this.formatBytes(parseInt(bandwidthMetrics.bytes || '0')),
          },
          transactions: {
            total: parseInt(transactionMetrics.total || '0'),
            types: transactionMetrics.types ? JSON.parse(transactionMetrics.types) : {},
          },
        },
      };
    } catch (error) {
      log.error('Error getting current usage:', error as any);
      throw new AppError('Failed to get usage data', 500);
    }
  }

  /**
   * Get average response time for API calls
   */
  private async getAverageResponseTime(organizationId: string, date: string): Promise<number> {
    try {
      const key = `${this.USAGE_PREFIX}${organizationId}:api_calls:${date}:response_times`;
      const responseTimes = await this.redis.lrange(key, 0, -1);

      if (responseTimes.length === 0) {
        return 0;
      }

      const total = responseTimes.reduce((sum, time) => sum + parseFloat(time), 0);
      return Math.round(total / responseTimes.length);
    } catch (error) {
      return 0;
    }
  }

  /**
   * Check if quota is exceeded
   */
  async isQuotaExceeded(organizationId: string, quotaType: QuotaType): Promise<boolean> {
    try {
      const quota = await prisma.usageQuota.findUnique({
        where: {
          organizationId_quotaType: {
            organizationId,
            quotaType,
          },
        },
      });

      if (!quota) {
        return false;
      }

      return quota.used >= quota.limit;
    } catch (error) {
      logger.error(`Error checking quota for ${organizationId}:`, error as any);
      return false;
    }
  }

  /**
   * Get quota warnings (80%, 90%, 100%)
   */
  async getQuotaWarnings(organizationId: string) {
    try {
      const quotas = await prisma.usageQuota.findMany({
        where: { organizationId },
      });

      const warnings = [];

      for (const quota of quotas) {
        const percentage = Number(quota.limit) > 0 ? (Number(quota.used) / Number(quota.limit)) * 100 : 0;

        if (percentage >= 100) {
          warnings.push({
            type: quota.quotaType,
            level: 'critical',
            message: `${quota.quotaType} quota exceeded (${Math.round(percentage)}%)`,
            used: quota.used,
            limit: quota.limit,
            percentage: Math.round(percentage),
          });
        } else if (percentage >= 90) {
          warnings.push({
            type: quota.quotaType,
            level: 'warning',
            message: `${quota.quotaType} quota at ${Math.round(percentage)}%`,
            used: quota.used,
            limit: quota.limit,
            percentage: Math.round(percentage),
          });
        } else if (percentage >= 80) {
          warnings.push({
            type: quota.quotaType,
            level: 'info',
            message: `${quota.quotaType} quota at ${Math.round(percentage)}%`,
            used: quota.used,
            limit: quota.limit,
            percentage: Math.round(percentage),
          });
        }
      }

      return warnings;
    } catch (error) {
      logger.error(`Error getting quota warnings for ${organizationId}:`, error as any);
      return [];
    }
  }

  /**
   * Reset quota usage (for testing or manual reset)
   */
  async resetQuotaUsage(organizationId: string, quotaType?: QuotaType) {
    const log = tenantLogger(organizationId);

    try {
      const whereClause: any = { organizationId };
      if (quotaType) {
        whereClause.quotaType = quotaType;
      }

      await prisma.usageQuota.updateMany({
        where: whereClause,
        data: { used: 0 },
      });

      log.info(`Quota usage reset for ${quotaType || 'all quotas'}`);
    } catch (error) {
      log.error('Error resetting quota usage:', error as any);
      throw new AppError('Failed to reset quota usage', 500);
    }
  }

  /**
   * Get usage statistics for a date range
   */
  async getUsageStats(organizationId: string, startDate: Date, endDate: Date) {
    const log = tenantLogger(organizationId);

    try {
      const stats: {
        apiCalls: { date: string; total: number }[];
        storage: { date: string; bytes: number; formatted: string }[];
        bandwidth: { date: string; bytes: number; formatted: string }[];
        transactions: { date: string; total: number }[];
      } = {
        apiCalls: [],
        storage: [],
        bandwidth: [],
        transactions: [],
      };

      const currentDate = new Date(startDate);

      while (currentDate <= endDate) {
        const dateStr = currentDate.toISOString().split('T')[0];

        const [apiData, storageData, bandwidthData, transactionData] = await Promise.all([
          this.redis.hgetall(`${this.USAGE_PREFIX}${organizationId}:api_calls:${dateStr}`),
          this.redis.hgetall(`${this.USAGE_PREFIX}${organizationId}:storage:${dateStr}`),
          this.redis.hgetall(`${this.USAGE_PREFIX}${organizationId}:bandwidth:${dateStr}`),
          this.redis.hgetall(`${this.USAGE_PREFIX}${organizationId}:transactions:${dateStr}`),
        ]);

        stats.apiCalls.push({
          date: dateStr,
          total: parseInt(apiData.total || '0'),
        });

        stats.storage.push({
          date: dateStr,
          bytes: parseInt(storageData.bytes || '0'),
          formatted: this.formatBytes(parseInt(storageData.bytes || '0')),
        });

        stats.bandwidth.push({
          date: dateStr,
          bytes: parseInt(bandwidthData.bytes || '0'),
          formatted: this.formatBytes(parseInt(bandwidthData.bytes || '0')),
        });

        stats.transactions.push({
          date: dateStr,
          total: parseInt(transactionData.total || '0'),
        });

        currentDate.setDate(currentDate.getDate() + 1);
      }

      return stats;
    } catch (error) {
      log.error('Error getting usage stats:', error as any);
      throw new AppError('Failed to get usage statistics', 500);
    }
  }

  /**
   * Format bytes to human readable format
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Close Redis connection
   */
  async close(): Promise<void> {
    await this.redis.quit();
  }
}
