import IORedis from 'ioredis';
import { env } from '@demo-saas/config';
import { logger } from '../utils/logger';
import crypto from 'crypto';

/**
 * Webhook idempotency service for preventing duplicate processing
 */
export class WebhookIdempotencyService {
  private redis: IORedis;
  private readonly IDEMPOTENCY_TTL = 30 * 60; // 30 minutes in seconds
  private readonly DEDUPLICATION_PREFIX = 'webhook:dedup:';

  constructor() {
    this.redis = new IORedis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
    });
  }

  /**
   * Generate idempotency key from webhook payload
   */
  generateIdempotencyKey(payload: any, webhookId?: string): string {
    // Use provided webhook ID or generate from payload
    if (webhookId) {
      return webhookId;
    }

    // Generate key from payload content
    const payloadString = JSON.stringify(payload, Object.keys(payload).sort());
    const hash = crypto.createHash('sha256').update(payloadString).digest('hex');
    
    return `webhook_${hash.substring(0, 16)}`;
  }

  /**
   * Check if webhook has already been processed
   */
  async isWebhookProcessed(idempotencyKey: string): Promise<boolean> {
    try {
      const key = `${this.DEDUPLICATION_PREFIX}${idempotencyKey}`;
      const exists = await this.redis.exists(key);
      
      logger.debug(`Checking webhook idempotency for key: ${idempotencyKey}`, {
        exists: !!exists,
      });
      
      return exists === 1;
    } catch (error) {
      logger.error('Error checking webhook idempotency:', error);
      // On error, allow processing to continue (fail open)
      return false;
    }
  }

  /**
   * Mark webhook as processed
   */
  async markWebhookProcessed(idempotencyKey: string, result?: any): Promise<void> {
    try {
      const key = `${this.DEDUPLICATION_PREFIX}${idempotencyKey}`;
      
      // Store processing result with TTL
      await this.redis.setex(
        key,
        this.IDEMPOTENCY_TTL,
        JSON.stringify({
          processedAt: new Date().toISOString(),
          result: result || null,
        })
      );
      
      logger.debug(`Marked webhook as processed: ${idempotencyKey}`);
    } catch (error) {
      logger.error('Error marking webhook as processed:', error);
      // Don't throw error as this is not critical
    }
  }

  /**
   * Get webhook processing result
   */
  async getWebhookResult(idempotencyKey: string): Promise<any> {
    try {
      const key = `${this.DEDUPLICATION_PREFIX}${idempotencyKey}`;
      const data = await this.redis.get(key);
      
      if (!data) {
        return null;
      }
      
      const parsed = JSON.parse(data);
      return parsed.result;
    } catch (error) {
      logger.error('Error getting webhook result:', error);
      return null;
    }
  }

  /**
   * Clean up expired idempotency keys
   */
  async cleanupExpiredKeys(): Promise<number> {
    try {
      const pattern = `${this.DEDUPLICATION_PREFIX}*`;
      const keys = await this.redis.keys(pattern);
      
      if (keys.length === 0) {
        return 0;
      }
      
      // Check TTL for each key and remove expired ones
      const pipeline = this.redis.pipeline();
      let removedCount = 0;
      
      for (const key of keys) {
        const ttl = await this.redis.ttl(key);
        if (ttl === -1 || ttl === -2) { // -1: no expiry, -2: key doesn't exist
          pipeline.del(key);
          removedCount++;
        }
      }
      
      if (removedCount > 0) {
        await pipeline.exec();
        logger.info(`Cleaned up ${removedCount} expired webhook idempotency keys`);
      }
      
      return removedCount;
    } catch (error) {
      logger.error('Error cleaning up expired keys:', error);
      return 0;
    }
  }

  /**
   * Get idempotency statistics
   */
  async getStats(): Promise<{
    totalKeys: number;
    expiredKeys: number;
    memoryUsage: string;
  }> {
    try {
      const pattern = `${this.DEDUPLICATION_PREFIX}*`;
      const keys = await this.redis.keys(pattern);
      
      let expiredCount = 0;
      for (const key of keys) {
        const ttl = await this.redis.ttl(key);
        if (ttl === -1 || ttl === -2) {
          expiredCount++;
        }
      }
      
      const info = await this.redis.memory('usage') as number;
      const memoryUsage = info ? `${Math.round(info / 1024 / 1024)}MB` : 'Unknown';
      
      return {
        totalKeys: keys.length,
        expiredKeys: expiredCount,
        memoryUsage,
      };
    } catch (error) {
      logger.error('Error getting idempotency stats:', error);
      return {
        totalKeys: 0,
        expiredKeys: 0,
        memoryUsage: 'Unknown',
      };
    }
  }

  /**
   * Close Redis connection
   */
  async close(): Promise<void> {
    await this.redis.quit();
  }
}
