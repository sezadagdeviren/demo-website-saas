import { Request, Response } from 'express';
import { prisma } from '@demo-saas/database';
import { z } from 'zod';
import { auditLoggingService } from '../../services/auditLoggingService';

const updateUserSchema = z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    role: z.enum(['SUPER_ADMIN', 'ADMIN', 'USER']).optional(),
    status: z.enum(['ACTIVE', 'SUSPENDED', 'BANNED']).optional(),
});

export const getUsers = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search as string;
        const role = req.query.role as string;
        const status = req.query.status as string;

        const where: any = {};

        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
            ];
        }

        if (role && ['SUPER_ADMIN', 'ADMIN', 'USER'].includes(role)) {
            where.role = role;
        }

        if (status && ['ACTIVE', 'SUSPENDED', 'BANNED'].includes(status)) {
            where.status = status;
        }

        const [users, totalCount] = await Promise.all([
            prisma.user.findMany({
                skip,
                take: limit,
                where,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    status: true,
                    createdAt: true,
                    updatedAt: true,
                    organizationUsers: {
                        include: {
                            organization: {
                                select: {
                                    name: true,
                                },
                            },
                        },
                    },
                },
            }),
            prisma.user.count({ where }),
        ]);

        res.json({
            status: 'success',
            data: {
                users,
                pagination: {
                    page,
                    limit,
                    totalCount,
                    totalPages: Math.ceil(totalCount / limit),
                },
                filters: {
                    search: search || null,
                    role: role || null,
                    status: status || null,
                },
            },
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch users' });
    }
};

export const updateUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const validationResult = updateUserSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validationResult.error.errors,
            });
        }

        const updates = validationResult.data;

        if (updates.email) {
            const existing = await prisma.user.findFirst({
                where: { email: updates.email, id: { not: id } },
            });
            if (existing) {
                return res.status(409).json({ status: 'error', message: 'Email already in use' });
            }
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: updates,
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                status: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        res.json({ status: 'success', data: updatedUser, message: 'User updated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update user' });
    }
};

export const deleteUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const adminUserId = (req as any).user?.userId;

        if (id === adminUserId) {
            return res.status(400).json({ status: 'error', message: 'Cannot delete your own account' });
        }

        await prisma.user.delete({ where: { id } });

        await auditLoggingService.logEvent({
            organizationId: 'SYSTEM',
            userId: adminUserId,
            action: 'USER_DELETED',
            resource: 'User',
            resourceId: id,
        });

        res.json({ status: 'success', message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to delete user' });
    }
};

export const banUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.update({
            where: { id },
            data: { status: 'BANNED' },
            select: { id: true, email: true, name: true, status: true },
        });

        await auditLoggingService.logEvent({
            organizationId: 'SYSTEM',
            userId: (req as any).user?.userId,
            action: 'USER_BANNED',
            resource: 'User',
            resourceId: id,
            metadata: { email: user.email },
        });

        res.json({ status: 'success', data: user, message: 'User banned successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to ban user' });
    }
};

export const suspendUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.update({
            where: { id },
            data: { status: 'SUSPENDED' },
            select: { id: true, email: true, name: true, status: true },
        });

        await auditLoggingService.logEvent({
            organizationId: 'SYSTEM',
            userId: (req as any).user?.userId,
            action: 'USER_SUSPENDED',
            resource: 'User',
            resourceId: id,
            metadata: { email: user.email },
        });

        res.json({ status: 'success', data: user, message: 'User suspended successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to suspend user' });
    }
};

export const activateUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.update({
            where: { id },
            data: { status: 'ACTIVE' },
            select: { id: true, email: true, name: true, status: true },
        });

        res.json({ status: 'success', data: user, message: 'User activated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to activate user' });
    }
};
