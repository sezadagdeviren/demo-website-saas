import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { env } from '@demo-saas/config';
import IORedis from 'ioredis';

/**
 * Monitoring service for SLA tracking, alerting, and performance monitoring
 */
export class MonitoringService {
  private redis: IORedis;
  private readonly METRICS_PREFIX = 'metrics:';
  private readonly ALERTS_PREFIX = 'alerts:';
  private readonly METRICS_TTL = 24 * 60 * 60; // 24 hours

  constructor() {
    this.redis = new IORedis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
    });
  }

  /**
   * Track API response time
   */
  async trackApiResponseTime(
    organizationId: string,
    endpoint: string,
    method: string,
    responseTime: number,
    statusCode: number
  ): Promise<void> {
    const log = tenantLogger(organizationId);
    
    try {
      const timestamp = Date.now();
      const key = `${this.METRICS_PREFIX}${organizationId}:api:${endpoint}:${method}`;
      
      // Store response time data
      await this.redis.lpush(`${key}:response_times`, responseTime);
      await this.redis.lpush(`${key}:status_codes`, statusCode);
      await this.redis.lpush(`${key}:timestamps`, timestamp);
      
      // Keep only last 1000 entries
      await this.redis.ltrim(`${key}:response_times`, 0, 999);
      await this.redis.ltrim(`${key}:status_codes`, 0, 999);
      await this.redis.ltrim(`${key}:timestamps`, 0, 999);
      
      // Set TTL
      await this.redis.expire(`${key}:response_times`, this.METRICS_TTL);
      await this.redis.expire(`${key}:status_codes`, this.METRICS_TTL);
      await this.redis.expire(`${key}:timestamps`, this.METRICS_TTL);
      
      // Check SLA compliance
      await this.checkSLACompliance(organizationId, endpoint, responseTime, statusCode);
      
      log.debug(`API response time tracked: ${endpoint} ${method} - ${responseTime}ms`);
    } catch (error) {
      log.error('Error tracking API response time:', error);
    }
  }

  /**
   * Track system resource usage
   */
  async trackResourceUsage(
    organizationId: string,
    resourceType: 'cpu' | 'memory' | 'disk' | 'network',
    usage: number,
    unit: string = 'percent'
  ): Promise<void> {
    const log = tenantLogger(organizationId);
    
    try {
      const timestamp = Date.now();
      const key = `${this.METRICS_PREFIX}${organizationId}:resources:${resourceType}`;
      
      // Store resource usage data
      await this.redis.lpush(`${key}:usage`, usage);
      await this.redis.lpush(`${key}:timestamps`, timestamp);
      
      // Keep only last 1000 entries
      await this.redis.ltrim(`${key}:usage`, 0, 999);
      await this.redis.ltrim(`${key}:timestamps`, 0, 999);
      
      // Set TTL
      await this.redis.expire(`${key}:usage`, this.METRICS_TTL);
      await this.redis.expire(`${key}:timestamps`, this.METRICS_TTL);
      
      // Check resource thresholds
      await this.checkResourceThresholds(organizationId, resourceType, usage);
      
      log.debug(`Resource usage tracked: ${resourceType} - ${usage}${unit}`);
    } catch (error) {
      log.error('Error tracking resource usage:', error);
    }
  }

  /**
   * Track error rate
   */
  async trackErrorRate(
    organizationId: string,
    errorType: string,
    errorMessage: string,
    stackTrace?: string
  ): Promise<void> {
    const log = tenantLogger(organizationId);
    
    try {
      const timestamp = Date.now();
      const key = `${this.METRICS_PREFIX}${organizationId}:errors:${errorType}`;
      
      // Store error data
      await this.redis.lpush(`${key}:messages`, errorMessage);
      await this.redis.lpush(`${key}:timestamps`, timestamp);
      
      if (stackTrace) {
        await this.redis.lpush(`${key}:stack_traces`, stackTrace);
        await this.redis.ltrim(`${key}:stack_traces`, 0, 99); // Keep only last 100 stack traces
      }
      
      // Keep only last 1000 entries
      await this.redis.ltrim(`${key}:messages`, 0, 999);
      await this.redis.ltrim(`${key}:timestamps`, 0, 999);
      
      // Set TTL
      await this.redis.expire(`${key}:messages`, this.METRICS_TTL);
      await this.redis.expire(`${key}:timestamps`, this.METRICS_TTL);
      await this.redis.expire(`${key}:stack_traces`, this.METRICS_TTL);
      
      // Check error thresholds
      await this.checkErrorThresholds(organizationId, errorType);
      
      log.debug(`Error tracked: ${errorType} - ${errorMessage}`);
    } catch (error) {
      log.error('Error tracking error rate:', error);
    }
  }

  /**
   * Check SLA compliance
   */
  private async checkSLACompliance(
    organizationId: string,
    endpoint: string,
    responseTime: number,
    statusCode: number
  ): Promise<void> {
    try {
      // Get organization's subscription plan
      const subscription = await prisma.subscription.findFirst({
        where: { organizationId },
        orderBy: { createdAt: 'desc' },
        include: { plan: true },
      });

      if (!subscription) {
        return;
      }

      const planTier = subscription.plan.name.toLowerCase();
      const slaThresholds = this.getSLAThresholds(planTier);
      
      // Check response time SLA
      if (responseTime > slaThresholds.responseTime) {
        await this.createAlert(organizationId, {
          type: 'SLA_VIOLATION',
          severity: 'WARNING',
          title: 'Response Time SLA Violation',
          message: `API endpoint ${endpoint} exceeded response time threshold: ${responseTime}ms > ${slaThresholds.responseTime}ms`,
          metadata: {
            endpoint,
            responseTime,
            threshold: slaThresholds.responseTime,
            planTier,
          },
        });
      }
      
      // Check error rate SLA
      if (statusCode >= 400) {
        await this.createAlert(organizationId, {
          type: 'ERROR_RATE_HIGH',
          severity: 'ERROR',
          title: 'High Error Rate',
          message: `API endpoint ${endpoint} returned error status: ${statusCode}`,
          metadata: {
            endpoint,
            statusCode,
            planTier,
          },
        });
      }
    } catch (error) {
      logger.error('Error checking SLA compliance:', error);
    }
  }

  /**
   * Check resource thresholds
   */
  private async checkResourceThresholds(
    organizationId: string,
    resourceType: string,
    usage: number
  ): Promise<void> {
    try {
      const thresholds = {
        cpu: 80,
        memory: 85,
        disk: 90,
        network: 75,
      };
      
      const threshold = thresholds[resourceType as keyof typeof thresholds];
      
      if (usage > threshold) {
        await this.createAlert(organizationId, {
          type: 'RESOURCE_THRESHOLD_EXCEEDED',
          severity: 'WARNING',
          title: `${resourceType.toUpperCase()} Usage High`,
          message: `${resourceType.toUpperCase()} usage is at ${usage}%, exceeding threshold of ${threshold}%`,
          metadata: {
            resourceType,
            usage,
            threshold,
          },
        });
      }
    } catch (error) {
      logger.error('Error checking resource thresholds:', error);
    }
  }

  /**
   * Check error thresholds
   */
  private async checkErrorThresholds(
    organizationId: string,
    errorType: string
  ): Promise<void> {
    try {
      const key = `${this.METRICS_PREFIX}${organizationId}:errors:${errorType}`;
      const errorCount = await this.redis.llen(`${key}:timestamps`);
      
      // Check if error count exceeds threshold in last hour
      const oneHourAgo = Date.now() - (60 * 60 * 1000);
      const recentErrors = await this.redis.lrange(`${key}:timestamps`, 0, -1);
      const recentErrorCount = recentErrors.filter(timestamp => 
        parseInt(timestamp) > oneHourAgo
      ).length;
      
      if (recentErrorCount > 10) { // Threshold: 10 errors per hour
        await this.createAlert(organizationId, {
          type: 'ERROR_RATE_HIGH',
          severity: 'ERROR',
          title: 'High Error Rate',
          message: `${errorType} errors exceeded threshold: ${recentErrorCount} errors in the last hour`,
          metadata: {
            errorType,
            errorCount: recentErrorCount,
            threshold: 10,
          },
        });
      }
    } catch (error) {
      logger.error('Error checking error thresholds:', error);
    }
  }

  /**
   * Create an alert
   */
  async createAlert(
    organizationId: string,
    alert: {
      type: string;
      severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'WARNING' | 'ERROR' | 'INFO';
      title: string;
      message: string;
      metadata?: Record<string, any>;
    }
  ): Promise<void> {
    const log = tenantLogger(organizationId);
    
    try {
      const alertId = `alert_${organizationId}_${Date.now()}`;
      const alertKey = `${this.ALERTS_PREFIX}${organizationId}:${alertId}`;
      
      const alertData = {
        id: alertId,
        organizationId,
        type: alert.type,
        severity: alert.severity,
        title: alert.title,
        message: alert.message,
        metadata: alert.metadata || {},
        createdAt: new Date().toISOString(),
        status: 'ACTIVE',
      };
      
      // Store alert in Redis
      await this.redis.setex(alertKey, this.METRICS_TTL, JSON.stringify(alertData));
      
      // Store alert in database
      await prisma.auditLog.create({
        data: {
          organizationId,
          action: 'ALERT_CREATED',
          resource: 'Alert',
          resourceId: alertId,
          metadata: alertData,
        },
      });
      
      // Send notification if critical
      if (alert.severity === 'CRITICAL' || alert.severity === 'ERROR') {
        await this.sendAlertNotification(organizationId, alertData);
      }
      
      log.warn(`Alert created: ${alert.title}`, { alertId, severity: alert.severity });
    } catch (error) {
      log.error('Error creating alert:', error);
    }
  }

  /**
   * Get SLA thresholds for a plan
   */
  private getSLAThresholds(planTier: string): {
    responseTime: number;
    uptime: number;
    errorRate: number;
  } {
    const thresholds = {
      free: {
        responseTime: 1000, // 1 second
        uptime: 99.5,
        errorRate: 5, // 5%
      },
      pro: {
        responseTime: 500, // 500ms
        uptime: 99.9,
        errorRate: 2, // 2%
      },
      business: {
        responseTime: 300, // 300ms
        uptime: 99.95,
        errorRate: 1, // 1%
      },
    };
    
    return thresholds[planTier as keyof typeof thresholds] || thresholds.free;
  }

  /**
   * Send alert notification
   */
  private async sendAlertNotification(
    organizationId: string,
    alert: any
  ): Promise<void> {
    try {
      // Get organization users
      const users = await prisma.organizationUser.findMany({
        where: { organizationId },
        include: { user: true },
      });
      
      // Send notification to each user
      for (const orgUser of users) {
        // In a real implementation, this would send actual notifications
        logger.warn(`Alert notification sent to ${orgUser.user.email}: ${alert.title}`);
      }
    } catch (error) {
      logger.error('Error sending alert notification:', error);
    }
  }

  /**
   * Get monitoring metrics for an organization
   */
  async getMonitoringMetrics(organizationId: string, timeRange: '1h' | '24h' | '7d' = '24h'): Promise<{
    apiMetrics: {
      totalRequests: number;
      averageResponseTime: number;
      errorRate: number;
      slaCompliance: number;
    };
    resourceMetrics: {
      cpu: { average: number; peak: number };
      memory: { average: number; peak: number };
      disk: { average: number; peak: number };
    };
    errorMetrics: {
      totalErrors: number;
      errorTypes: Record<string, number>;
      recentErrors: Array<{
        type: string;
        message: string;
        timestamp: string;
      }>;
    };
    alerts: Array<{
      id: string;
      type: string;
      severity: string;
      title: string;
      message: string;
      createdAt: string;
      status: string;
    }>;
  }> {
    const log = tenantLogger(organizationId);
    
    try {
      const timeRangeMs = this.getTimeRangeMs(timeRange);
      const cutoffTime = Date.now() - timeRangeMs;
      
      // Get API metrics
      const apiMetrics = await this.getApiMetrics(organizationId, cutoffTime);
      
      // Get resource metrics
      const resourceMetrics = await this.getResourceMetrics(organizationId, cutoffTime);
      
      // Get error metrics
      const errorMetrics = await this.getErrorMetrics(organizationId, cutoffTime);
      
      // Get active alerts
      const alerts = await this.getActiveAlerts(organizationId);
      
      log.debug(`Retrieved monitoring metrics for organization ${organizationId}`);
      
      return {
        apiMetrics,
        resourceMetrics,
        errorMetrics,
        alerts,
      };
    } catch (error) {
      log.error('Error getting monitoring metrics:', error);
      throw new AppError('Failed to get monitoring metrics', 500);
    }
  }

  /**
   * Get API metrics
   */
  private async getApiMetrics(organizationId: string, cutoffTime: number): Promise<{
    totalRequests: number;
    averageResponseTime: number;
    errorRate: number;
    slaCompliance: number;
  }> {
    try {
      // Get all API endpoints for the organization
      const pattern = `${this.METRICS_PREFIX}${organizationId}:api:*`;
      const keys = await this.redis.keys(pattern);
      
      let totalRequests = 0;
      let totalResponseTime = 0;
      let errorCount = 0;
      let slaViolations = 0;
      
      for (const key of keys) {
        if (key.includes(':response_times:')) {
          const responseTimes = await this.redis.lrange(key, 0, -1);
          const timestamps = await this.redis.lrange(key.replace(':response_times:', ':timestamps:'), 0, -1);
          
          const recentData = responseTimes.filter((_, index) => 
            parseInt(timestamps[index]) > cutoffTime
          );
          
          totalRequests += recentData.length;
          totalResponseTime += recentData.reduce((sum, time) => sum + parseFloat(time), 0);
        }
        
        if (key.includes(':status_codes:')) {
          const statusCodes = await this.redis.lrange(key, 0, -1);
          const timestamps = await this.redis.lrange(key.replace(':status_codes:', ':timestamps:'), 0, -1);
          
          const recentData = statusCodes.filter((_, index) => 
            parseInt(timestamps[index]) > cutoffTime
          );
          
          errorCount += recentData.filter(code => parseInt(code) >= 400).length;
        }
      }
      
      const averageResponseTime = totalRequests > 0 ? totalResponseTime / totalRequests : 0;
      const errorRate = totalRequests > 0 ? (errorCount / totalRequests) * 100 : 0;
      const slaCompliance = totalRequests > 0 ? ((totalRequests - slaViolations) / totalRequests) * 100 : 100;
      
      return {
        totalRequests,
        averageResponseTime: Math.round(averageResponseTime),
        errorRate: Math.round(errorRate * 100) / 100,
        slaCompliance: Math.round(slaCompliance * 100) / 100,
      };
    } catch (error) {
      logger.error('Error getting API metrics:', error);
      return {
        totalRequests: 0,
        averageResponseTime: 0,
        errorRate: 0,
        slaCompliance: 100,
      };
    }
  }

  /**
   * Get resource metrics
   */
  private async getResourceMetrics(organizationId: string, cutoffTime: number): Promise<{
    cpu: { average: number; peak: number };
    memory: { average: number; peak: number };
    disk: { average: number; peak: number };
  }> {
    try {
      const resources = ['cpu', 'memory', 'disk'];
      const metrics: any = {};
      
      for (const resource of resources) {
        const key = `${this.METRICS_PREFIX}${organizationId}:resources:${resource}`;
        const usage = await this.redis.lrange(`${key}:usage`, 0, -1);
        const timestamps = await this.redis.lrange(`${key}:timestamps`, 0, -1);
        
        const recentData = usage.filter((_, index) => 
          parseInt(timestamps[index]) > cutoffTime
        ).map(val => parseFloat(val));
        
        if (recentData.length > 0) {
          metrics[resource] = {
            average: Math.round(recentData.reduce((sum, val) => sum + val, 0) / recentData.length),
            peak: Math.round(Math.max(...recentData)),
          };
        } else {
          metrics[resource] = { average: 0, peak: 0 };
        }
      }
      
      return metrics;
    } catch (error) {
      logger.error('Error getting resource metrics:', error);
      return {
        cpu: { average: 0, peak: 0 },
        memory: { average: 0, peak: 0 },
        disk: { average: 0, peak: 0 },
      };
    }
  }

  /**
   * Get error metrics
   */
  private async getErrorMetrics(organizationId: string, cutoffTime: number): Promise<{
    totalErrors: number;
    errorTypes: Record<string, number>;
    recentErrors: Array<{
      type: string;
      message: string;
      timestamp: string;
    }>;
  }> {
    try {
      const pattern = `${this.METRICS_PREFIX}${organizationId}:errors:*`;
      const keys = await this.redis.keys(pattern);
      
      let totalErrors = 0;
      const errorTypes: Record<string, number> = {};
      const recentErrors: Array<{
        type: string;
        message: string;
        timestamp: string;
      }> = [];
      
      for (const key of keys) {
        if (key.includes(':messages:')) {
          const errorType = key.split(':').pop()?.replace(':messages', '') || 'unknown';
          const messages = await this.redis.lrange(key, 0, -1);
          const timestamps = await this.redis.lrange(key.replace(':messages:', ':timestamps:'), 0, -1);
          
          const recentData = messages.filter((_, index) => 
            parseInt(timestamps[index]) > cutoffTime
          );
          
          totalErrors += recentData.length;
          errorTypes[errorType] = (errorTypes[errorType] || 0) + recentData.length;
          
          // Add recent errors
          recentData.forEach((message, index) => {
            recentErrors.push({
              type: errorType,
              message,
              timestamp: new Date(parseInt(timestamps[index])).toISOString(),
            });
          });
        }
      }
      
      // Sort recent errors by timestamp (newest first)
      recentErrors.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      return {
        totalErrors,
        errorTypes,
        recentErrors: recentErrors.slice(0, 10), // Return only last 10 errors
      };
    } catch (error) {
      logger.error('Error getting error metrics:', error);
      return {
        totalErrors: 0,
        errorTypes: {},
        recentErrors: [],
      };
    }
  }

  /**
   * Get active alerts
   */
  private async getActiveAlerts(organizationId: string): Promise<Array<{
    id: string;
    type: string;
    severity: string;
    title: string;
    message: string;
    createdAt: string;
    status: string;
  }>> {
    try {
      const pattern = `${this.ALERTS_PREFIX}${organizationId}:*`;
      const keys = await this.redis.keys(pattern);
      
      const alerts = [];
      
      for (const key of keys) {
        const alertData = await this.redis.get(key);
        if (alertData) {
          const alert = JSON.parse(alertData);
          alerts.push({
            id: alert.id,
            type: alert.type,
            severity: alert.severity,
            title: alert.title,
            message: alert.message,
            createdAt: alert.createdAt,
            status: alert.status,
          });
        }
      }
      
      // Sort by creation time (newest first)
      alerts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      return alerts.slice(0, 20); // Return only last 20 alerts
    } catch (error) {
      logger.error('Error getting active alerts:', error);
      return [];
    }
  }

  /**
   * Get time range in milliseconds
   */
  private getTimeRangeMs(timeRange: string): number {
    switch (timeRange) {
      case '1h':
        return 60 * 60 * 1000;
      case '24h':
        return 24 * 60 * 60 * 1000;
      case '7d':
        return 7 * 24 * 60 * 60 * 1000;
      default:
        return 24 * 60 * 60 * 1000;
    }
  }

  /**
   * Close Redis connection
   */
  async close(): Promise<void> {
    await this.redis.quit();
  }
}
