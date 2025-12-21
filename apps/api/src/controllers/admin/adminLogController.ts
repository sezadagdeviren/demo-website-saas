import { Request, Response } from 'express';
import { auditLoggingService } from '../../services/auditLoggingService';

export const getAuditLogs = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const resource = req.query.resource as string;
        const action = req.query.action as string;
        const userId = req.query.userId as string;
        const orgId = req.query.organizationId as string;

        const { logs, total } = await auditLoggingService.getAuditLogs(orgId, {
            page,
            limit,
            resource,
            action,
            userId,
        });

        res.json({
            status: 'success',
            data: {
                logs,
                pagination: {
                    page,
                    limit,
                    totalCount: total,
                    totalPages: Math.ceil(total / limit),
                }
            },
        });
    } catch (error) {
        console.error('Error fetching audit logs:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch audit logs' });
    }
};

export const getActivity = async (req: Request, res: Response) => {
    try {
        const { logs } = await auditLoggingService.getAuditLogs(undefined, { limit: 20 });
        const activity = logs.map(log => ({
            id: log.id,
            action: log.action,
            resource: log.resource,
            resourceId: log.resourceId,
            user: log.userId || 'System',
            timestamp: log.createdAt,
            metadata: log.metadata,
        }));
        res.json({ status: 'success', data: activity });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch activity' });
    }
};
