import { prisma } from '@demo-saas/database';

interface AuditLogData {
    organizationId: string;
    userId?: string;
    action: string;
    resource: string;
    resourceId?: string;
    metadata?: any;
}

export class AuditLogService {
    /**
     * Create an audit log entry
     */
    static async log(data: AuditLogData): Promise<void> {
        try {
            await prisma.auditLog.create({
                data: {
                    organizationId: data.organizationId,
                    userId: data.userId,
                    action: data.action,
                    resource: data.resource,
                    resourceId: data.resourceId,
                    metadata: data.metadata || {},
                },
            });
        } catch (error) {
            console.error('Audit log error:', error);
            // Don't throw - audit logs shouldn't break the flow
        }
    }

    /**
     * Get audit logs with filters
     */
    static async getLogs(filters: {
        organizationId?: string;
        userId?: string;
        resource?: string;
        action?: string;
        page?: number;
        limit?: number;
    }) {
        const page = filters.page || 1;
        const limit = filters.limit || 50;
        const skip = (page - 1) * limit;

        const where: any = {};

        if (filters.organizationId) where.organizationId = filters.organizationId;
        if (filters.userId) where.userId = filters.userId;
        if (filters.resource) where.resource = filters.resource;
        if (filters.action) where.action = filters.action;

        const [logs, totalCount] = await Promise.all([
            prisma.auditLog.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.auditLog.count({ where }),
        ]);

        return {
            logs,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
            },
        };
    }

    /**
     * Helper methods for common actions
     */
    static async logUserAction(
        organizationId: string,
        userId: string,
        action: 'CREATE' | 'UPDATE' | 'DELETE' | 'BAN' | 'SUSPEND' | 'ACTIVATE',
        targetUserId: string,
        metadata?: any
    ) {
        await this.log({
            organizationId,
            userId,
            action: `USER_${action}`,
            resource: 'USER',
            resourceId: targetUserId,
            metadata,
        });
    }

    static async logSiteAction(
        organizationId: string,
        userId: string,
        action: 'CREATE' | 'UPDATE' | 'DELETE' | 'SUSPEND' | 'ACTIVATE',
        siteId: string,
        metadata?: any
    ) {
        await this.log({
            organizationId,
            userId,
            action: `SITE_${action}`,
            resource: 'SITE',
            resourceId: siteId,
            metadata,
        });
    }

    static async logAdminLogin(userId: string, email: string, success: boolean) {
        // For admin actions, use a system organization
        const SYSTEM_ORG_ID = 'system';

        await this.log({
            organizationId: SYSTEM_ORG_ID,
            userId,
            action: success ? 'ADMIN_LOGIN_SUCCESS' : 'ADMIN_LOGIN_FAILED',
            resource: 'ADMIN',
            metadata: { email, timestamp: new Date() },
        });
    }
}
