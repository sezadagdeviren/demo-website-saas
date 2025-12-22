import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

/**
 * Audit logging service for tracking tenant data access and changes
 */
export class AuditLoggingService {
  /**
   * Log an audit event
   */
  async logEvent(data: {
    userId: string;
    action: string;
    resource: string;
    resourceId?: string;
    metadata?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    const log = tenantLogger(data.userId);

    try {
      await prisma.auditLog.create({
        data: {
          userId: data.userId,
          action: data.action,
          resource: data.resource,
          resourceId: data.resourceId,
          metadata: {
            ...(data.metadata as Record<string, any> || {}),
            ipAddress: data.ipAddress,
            userAgent: data.userAgent,
            timestamp: new Date().toISOString(),
          },
        },
      });

      log.debug(`Audit event logged: ${data.action} on ${data.resource}`, {
        userId: data.userId,
        resourceId: data.resourceId,
      });
    } catch (error) {
      log.error('Error logging audit event:', { error });
      // Don't throw error as audit logging should not break the main flow
    }
  }

  /**
   * Log data access
   */
  async logDataAccess(
    userId: string,
    resource: string,
    resourceId: string,
    operation: 'READ' | 'WRITE' | 'DELETE',
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      userId,
      action: `DATA_${operation}`,
      resource,
      resourceId,
      metadata: {
        ...(metadata as Record<string, any> || {}),
        operation,
      },
    });
  }

  /**
   * Log authentication events
   */
  async logAuthentication(
    userId: string,
    action: 'LOGIN' | 'LOGOUT' | 'LOGIN_FAILED' | 'PASSWORD_CHANGED' | 'PASSWORD_RESET',
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      userId,
      action: `AUTH_${action}`,
      resource: 'User',
      resourceId: userId,
      metadata: {
        ...(metadata as Record<string, any> || {}),
        authAction: action,
      },
    });
  }

  /**
   * Log payment events
   */
  async logPayment(
    userId: string,
    action: 'PAYMENT_INITIATED' | 'PAYMENT_SUCCEEDED' | 'PAYMENT_FAILED' | 'REFUND_PROCESSED',
    resourceId: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      userId,
      action: `PAYMENT_${action}`,
      resource: 'Payment',
      resourceId,
      metadata: {
        ...(metadata as Record<string, any> || {}),
        paymentAction: action,
      },
    });
  }

  /**
   * Log subscription events
   */
  async logSubscription(
    userId: string,
    action: 'SUBSCRIPTION_CREATED' | 'SUBSCRIPTION_UPDATED' | 'SUBSCRIPTION_CANCELED' | 'SUBSCRIPTION_RENEWED',
    resourceId: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      userId,
      action: `SUBSCRIPTION_${action}`,
      resource: 'Subscription',
      resourceId,
      metadata: {
        ...(metadata as Record<string, any> || {}),
        subscriptionAction: action,
      },
    });
  }

  /**
   * Log tenant lifecycle events
   */
  async logTenantLifecycle(
    userId: string,
    action: 'TENANT_CREATED' | 'TENANT_UPDATED' | 'TENANT_SUSPENDED' | 'TENANT_ACTIVATED' | 'TENANT_DELETED',
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      userId,
      action: `TENANT_${action}`,
      resource: 'User',
      resourceId: userId,
      metadata: {
        ...(metadata as Record<string, any> || {}),
        tenantAction: action,
      },
    });
  }

  /**
   * Log feature flag changes
   */
  async logFeatureFlagChange(
    userId: string,
    featureName: string,
    action: 'ENABLED' | 'DISABLED',
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      userId,
      action: `FEATURE_${action}`,
      resource: 'FeatureFlag',
      resourceId: featureName,
      metadata: {
        ...(metadata as Record<string, any> || {}),
        featureName,
        featureAction: action,
      },
    });
  }

  /**
   * Log API access
   */
  async logApiAccess(
    userId: string,
    endpoint: string,
    method: string,
    statusCode: number,
    responseTime: number,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      userId,
      action: 'API_ACCESS',
      resource: 'API',
      resourceId: endpoint,
      metadata: {
        ...metadata,
        endpoint,
        method,
        statusCode,
        responseTime,
      },
    });
  }

  /**
   * Log security events
   */
  async logSecurityEvent(
    userId: string,
    action: 'SUSPICIOUS_ACTIVITY' | 'RATE_LIMIT_EXCEEDED' | 'UNAUTHORIZED_ACCESS' | 'DATA_BREACH_ATTEMPT',
    resource: string,
    resourceId?: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      userId,
      action: `SECURITY_${action}`,
      resource,
      resourceId,
      metadata: {
        ...metadata,
        securityAction: action,
        severity: this.getSecuritySeverity(action),
      },
    });
  }

  /**
   * Get audit logs for a user
   */
  /**
   * Get audit logs (supports both user-scoped and global)
   */
  async getAuditLogs(
    userId?: string,
    options: {
      page?: number;
      limit?: number;
      action?: string;
      resource?: string;
      userId?: string;
      startDate?: Date;
      endDate?: Date;
    } = {}
  ): Promise<{
    logs: any[];
    total: number;
    page: number;
    limit: number;
  }> {
    // If userId is provided, use tenant logger, otherwise use global logger
    const log = userId ? tenantLogger(userId) : logger;

    try {
      const {
        page = 1,
        limit = 50,
        action,
        resource,
        userId,
        startDate,
        endDate,
      } = options;

      const skip = (page - 1) * limit;

      const where: any = {};

      if (userId) {
        where.userId = userId;
      }

      if (action) {
        where.action = { contains: action, mode: 'insensitive' };
      }

      if (resource) {
        where.resource = { contains: resource, mode: 'insensitive' };
      }

      if (userId) {
        where.userId = userId;
      }

      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = startDate;
        if (endDate) where.createdAt.lte = endDate;
      }

      const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.auditLog.count({ where }),
      ]);

      log.debug(`Retrieved ${logs.length} audit logs${userId ? ` for user ${userId}` : ' (global)'}`);

      return {
        logs,
        total,
        page,
        limit,
      };
    } catch (error) {
      log.error('Error getting audit logs:', { error });
      throw new AppError('Failed to get audit logs', 500);
    }
  }

  /**
   * Get audit statistics for a user
   */
  async getAuditStats(userId: string, days: number = 30): Promise<{
    totalEvents: number;
    eventsByAction: Record<string, number>;
    eventsByResource: Record<string, number>;
    dailyEvents: Array<{ date: string; count: number }>;
  }> {
    const log = tenantLogger(userId);

    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const logs = await prisma.auditLog.findMany({
        where: {
          userId,
          createdAt: {
            gte: startDate,
          },
        },
      });

      const stats = {
        totalEvents: logs.length,
        eventsByAction: {} as Record<string, number>,
        eventsByResource: {} as Record<string, number>,
        dailyEvents: [] as Array<{ date: string; count: number }>,
      };

      // Process logs
      const dailyCounts: Record<string, number> = {};

      for (const logEntry of logs) {
        // Count by action
        stats.eventsByAction[logEntry.action] = (stats.eventsByAction[logEntry.action] || 0) + 1;

        // Count by resource
        stats.eventsByResource[logEntry.resource] = (stats.eventsByResource[logEntry.resource] || 0) + 1;

        // Count by day
        const date = logEntry.createdAt.toISOString().split('T')[0];
        dailyCounts[date] = (dailyCounts[date] || 0) + 1;
      }

      // Convert daily counts to array
      stats.dailyEvents = Object.entries(dailyCounts)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));

      log.debug(`Generated audit stats for user ${userId}`);

      return stats;
    } catch (error) {
      log.error('Error getting audit stats:', { error });
      throw new AppError('Failed to get audit statistics', 500);
    }
  }

  /**
   * Get security events for a user
   */
  async getSecurityEvents(
    userId: string,
    days: number = 7
  ): Promise<{
    totalEvents: number;
    eventsByType: Record<string, number>;
    recentEvents: any[];
  }> {
    const log = tenantLogger(userId);

    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const logs = await prisma.auditLog.findMany({
        where: {
          userId,
          action: {
            startsWith: 'SECURITY_',
          },
          createdAt: {
            gte: startDate,
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
        // Note: User relation not available in current schema
      });

      const eventsByType: Record<string, number> = {};

      for (const logEntry of logs) {
        eventsByType[logEntry.action] = (eventsByType[logEntry.action] || 0) + 1;
      }

      log.debug(`Retrieved ${logs.length} security events for user ${userId}`);

      return {
        totalEvents: logs.length,
        eventsByType,
        recentEvents: logs,
      };
    } catch (error) {
      log.error('Error getting security events:', { error });
      throw new AppError('Failed to get security events', 500);
    }
  }

  /**
   * Get security severity level
   */
  private getSecuritySeverity(action: string): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    switch (action) {
      case 'SUSPICIOUS_ACTIVITY':
        return 'MEDIUM';
      case 'RATE_LIMIT_EXCEEDED':
        return 'LOW';
      case 'UNAUTHORIZED_ACCESS':
        return 'HIGH';
      case 'DATA_BREACH_ATTEMPT':
        return 'CRITICAL';
      default:
        return 'LOW';
    }
  }

  /**
   * Clean up old audit logs
   */
  async cleanupOldLogs(userId: string, daysToKeep: number = 90): Promise<number> {
    const log = tenantLogger(userId);

    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      const result = await prisma.auditLog.deleteMany({
        where: {
          userId,
          createdAt: {
            lt: cutoffDate,
          },
        },
      });

      log.info(`Cleaned up ${result.count} old audit logs`);

      return result.count;
    } catch (error) {
      log.error('Error cleaning up old audit logs:', { error });
      throw new AppError('Failed to clean up old audit logs', 500);
    }
  }
}

export const auditLoggingService = new AuditLoggingService();

