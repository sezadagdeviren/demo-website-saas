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
    organizationId: string;
    userId?: string;
    action: string;
    resource: string;
    resourceId?: string;
    metadata?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    const log = tenantLogger(data.organizationId);

    try {
      await prisma.auditLog.create({
        data: {
          organizationId: data.organizationId,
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
    organizationId: string,
    userId: string,
    resource: string,
    resourceId: string,
    operation: 'READ' | 'WRITE' | 'DELETE',
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      organizationId,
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
    organizationId: string,
    userId: string,
    action: 'LOGIN' | 'LOGOUT' | 'LOGIN_FAILED' | 'PASSWORD_CHANGED' | 'PASSWORD_RESET',
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      organizationId,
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
    organizationId: string,
    userId: string,
    action: 'PAYMENT_INITIATED' | 'PAYMENT_SUCCEEDED' | 'PAYMENT_FAILED' | 'REFUND_PROCESSED',
    resourceId: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      organizationId,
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
    organizationId: string,
    userId: string,
    action: 'SUBSCRIPTION_CREATED' | 'SUBSCRIPTION_UPDATED' | 'SUBSCRIPTION_CANCELED' | 'SUBSCRIPTION_RENEWED',
    resourceId: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      organizationId,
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
    organizationId: string,
    action: 'TENANT_CREATED' | 'TENANT_UPDATED' | 'TENANT_SUSPENDED' | 'TENANT_ACTIVATED' | 'TENANT_DELETED',
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      organizationId,
      action: `TENANT_${action}`,
      resource: 'Organization',
      resourceId: organizationId,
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
    organizationId: string,
    userId: string,
    featureName: string,
    action: 'ENABLED' | 'DISABLED',
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      organizationId,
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
    organizationId: string,
    userId: string,
    endpoint: string,
    method: string,
    statusCode: number,
    responseTime: number,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      organizationId,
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
    organizationId: string,
    userId: string,
    action: 'SUSPICIOUS_ACTIVITY' | 'RATE_LIMIT_EXCEEDED' | 'UNAUTHORIZED_ACCESS' | 'DATA_BREACH_ATTEMPT',
    resource: string,
    resourceId?: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.logEvent({
      organizationId,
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
   * Get audit logs for an organization
   */
  /**
   * Get audit logs (supports both organization-scoped and global)
   */
  async getAuditLogs(
    organizationId?: string,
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
    // If organizationId is provided, use tenant logger, otherwise use global logger
    const log = organizationId ? tenantLogger(organizationId) : logger;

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

      if (organizationId) {
        where.organizationId = organizationId;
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

      log.debug(`Retrieved ${logs.length} audit logs${organizationId ? ` for organization ${organizationId}` : ' (global)'}`);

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
   * Get audit statistics for an organization
   */
  async getAuditStats(organizationId: string, days: number = 30): Promise<{
    totalEvents: number;
    eventsByAction: Record<string, number>;
    eventsByResource: Record<string, number>;
    eventsByUser: Record<string, number>;
    dailyEvents: Array<{ date: string; count: number }>;
  }> {
    const log = tenantLogger(organizationId);

    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const logs = await prisma.auditLog.findMany({
        where: {
          organizationId,
          createdAt: {
            gte: startDate,
          },
        },
        // Note: User relation not available in current schema
      });

      const stats = {
        totalEvents: logs.length,
        eventsByAction: {} as Record<string, number>,
        eventsByResource: {} as Record<string, number>,
        eventsByUser: {} as Record<string, number>,
        dailyEvents: [] as Array<{ date: string; count: number }>,
      };

      // Process logs
      const dailyCounts: Record<string, number> = {};

      for (const logEntry of logs) {
        // Count by action
        stats.eventsByAction[logEntry.action] = (stats.eventsByAction[logEntry.action] || 0) + 1;

        // Count by resource
        stats.eventsByResource[logEntry.resource] = (stats.eventsByResource[logEntry.resource] || 0) + 1;

        // Count by user
        if (logEntry.userId) {
          const userKey = logEntry.userId; // User relation not available
          stats.eventsByUser[userKey] = (stats.eventsByUser[userKey] || 0) + 1;
        }

        // Count by day
        const date = logEntry.createdAt.toISOString().split('T')[0];
        dailyCounts[date] = (dailyCounts[date] || 0) + 1;
      }

      // Convert daily counts to array
      stats.dailyEvents = Object.entries(dailyCounts)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));

      log.debug(`Generated audit stats for organization ${organizationId}`);

      return stats;
    } catch (error) {
      log.error('Error getting audit stats:', { error });
      throw new AppError('Failed to get audit statistics', 500);
    }
  }

  /**
   * Get security events for an organization
   */
  async getSecurityEvents(
    organizationId: string,
    days: number = 7
  ): Promise<{
    totalEvents: number;
    eventsByType: Record<string, number>;
    recentEvents: any[];
  }> {
    const log = tenantLogger(organizationId);

    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const logs = await prisma.auditLog.findMany({
        where: {
          organizationId,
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

      log.debug(`Retrieved ${logs.length} security events for organization ${organizationId}`);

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
  async cleanupOldLogs(organizationId: string, daysToKeep: number = 90): Promise<number> {
    const log = tenantLogger(organizationId);

    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      const result = await prisma.auditLog.deleteMany({
        where: {
          organizationId,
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

