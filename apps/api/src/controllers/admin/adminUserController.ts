import { Response } from 'express';
import { prisma } from '@demo-saas/database';
import { z } from 'zod';
import { auditLoggingService } from '../../services/auditLoggingService';
import { AuthenticatedRequest } from '../../middleware/authMiddleware';


import { hash } from 'bcryptjs';

const createUserSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['SUPER_ADMIN', 'ADMIN', 'USER']).default('USER'),
    status: z.enum(['ACTIVE', 'SUSPENDED', 'BANNED']).default('ACTIVE'),
    companyName: z.string().optional(),
    tcNo: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    district: z.string().optional(),
    zip: z.string().optional(),
});

const updateUserSchema = z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    role: z.enum(['SUPER_ADMIN', 'ADMIN', 'USER']).optional(),
    status: z.enum(['ACTIVE', 'SUSPENDED', 'BANNED']).optional(),
    companyName: z.string().optional(),
    tcNo: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    district: z.string().optional(),
    zip: z.string().optional(),
});

export const getUsers = async (req: AuthenticatedRequest, res: Response) => {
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
                    companyName: true,
                    tcNo: true,
                    phone: true,
                    address: true,
                    city: true,
                    district: true,
                    zip: true,
                    isEmailVerified: true,
                    createdAt: true,
                    updatedAt: true,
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

export const createUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const validationResult = createUserSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validationResult.error.errors,
            });
        }

        const data = validationResult.data;

        const existing = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (existing) {
            return res.status(409).json({ status: 'error', message: 'Email already in use' });
        }

        const hashedPassword = await hash(data.password, 10);

        const newUser = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                password: hashedPassword,
                role: data.role,
                status: data.status,
                companyName: data.companyName,
                tcNo: data.tcNo,
                phone: data.phone,
                address: data.address,
                city: data.city,
                district: data.district,
                zip: data.zip,
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                status: true,
                companyName: true,
                createdAt: true,
            },
        });

        await auditLoggingService.logEvent({
            userId: req.userId!,
            action: 'USER_CREATED',
            resource: 'User',
            resourceId: newUser.id,
            metadata: { email: newUser.email },
        });

        res.status(201).json({ status: 'success', data: newUser, message: 'User created successfully' });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ status: 'error', message: 'Failed to create user' });
    }
};

export const updateUser = async (req: AuthenticatedRequest, res: Response) => {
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
                companyName: true,
                tcNo: true,
                phone: true,
                address: true,
                city: true,
                district: true,
                zip: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        res.json({ status: 'success', data: updatedUser, message: 'User updated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update user' });
    }
};

export const deleteUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const adminUserId = req.userId!;

        if (id === adminUserId) {
            return res.status(400).json({ status: 'error', message: 'Cannot delete your own account' });
        }

        await prisma.user.delete({ where: { id } });

        await auditLoggingService.logEvent({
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

export const banUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.update({
            where: { id },
            data: { status: 'BANNED' },
            select: { id: true, email: true, name: true, status: true },
        });

        await auditLoggingService.logEvent({
            userId: req.userId!,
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

export const suspendUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.update({
            where: { id },
            data: { status: 'SUSPENDED' },
            select: { id: true, email: true, name: true, status: true },
        });

        await auditLoggingService.logEvent({
            userId: req.userId!,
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

export const activateUser = async (req: AuthenticatedRequest, res: Response) => {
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
