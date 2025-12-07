import { Router, Request, Response } from 'express';
import { prisma } from '@demo-saas/database';
import { z } from 'zod';
import { compare } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '@demo-saas/config';

const router = Router();

// Validation schemas
const adminLoginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

/**
 * POST /api/v1/admin/login
 * Admin login - Only for super admin users
 */
router.post('/login', async (req: Request, res: Response) => {
    try {
        // Validate request body
        const validationResult = adminLoginSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validationResult.error.errors,
            });
        }

        const { email, password } = validationResult.data;

        // Find user by email
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid credentials',
            });
        }

        // Check if user has admin privileges
        if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
            return res.status(403).json({
                status: 'error',
                message: 'Access denied. Admin access required.',
            });
        }

        // Verify password
        const isPasswordValid = await compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid credentials',
            });
        }

        // Create JWT token
        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                isAdmin: true,
            },
            env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        res.json({
            status: 'success',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    status: user.status,
                },
                token,
                expiresAt,
            },
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Login failed',
        });
    }
});

/**
 * GET /api/v1/admin/stats
 * Get platform statistics
 */
router.get('/stats', async (req: Request, res: Response) => {
    try {
        // Get counts from database
        const [userCount, siteCount, orgCount, templateCount] = await Promise.all([
            prisma.user.count(),
            prisma.site.count(),
            prisma.organization.count(),
            prisma.template.count({ where: { isActive: true } }),
        ]);

        // Get sites by environment
        const demoSites = await prisma.site.count({
            where: { environment: 'DEMO' },
        });

        const productionSites = await prisma.site.count({
            where: { environment: 'PRODUCTION' },
        });

        // Calculate growth (mock for now - you can add createdAt comparisons)
        const stats = {
            totalUsers: userCount,
            totalSites: siteCount,
            activeSites: productionSites,
            demoSites,
            totalOrganizations: orgCount,
            activeTemplates: templateCount,
            // Mock revenue - integrate with payment system later
            revenue: 12450,
            // Mock growth percentages
            growth: {
                users: 12,
                sites: 8,
                revenue: 23,
            },
        };

        res.json({
            status: 'success',
            data: stats,
        });
    } catch (error) {
        console.error('Error fetching admin stats:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch statistics',
        });
    }
});

/**
 * GET /api/v1/admin/users
 * Get all users with pagination
 */
router.get('/users', async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const [users, totalCount] = await Promise.all([
            prisma.user.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    email: true,
                    name: true,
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
            prisma.user.count(),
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
            },
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch users',
        });
    }
});

/**
 * GET /api/v1/admin/sites
 * Get all sites with pagination
 */
router.get('/sites', async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const [sites, totalCount] = await Promise.all([
            prisma.site.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    organization: {
                        select: {
                            name: true,
                        },
                    },
                    template: {
                        select: {
                            name: true,
                            type: true,
                        },
                    },
                },
            }),
            prisma.site.count(),
        ]);

        res.json({
            status: 'success',
            data: {
                sites,
                pagination: {
                    page,
                    limit,
                    totalCount,
                    totalPages: Math.ceil(totalCount / limit),
                },
            },
        });
    } catch (error) {
        console.error('Error fetching sites:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch sites',
        });
    }
});

/**
 * GET /api/v1/admin/activity
 * Get recent platform activity
 */
router.get('/activity', async (req: Request, res: Response) => {
    try {
        // Get recent sites (as activity indicator)
        const recentSites = await prisma.site.findMany({
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
                organization: {
                    include: {
                        organizationUsers: {
                            include: {
                                user: {
                                    select: {
                                        email: true,
                                        name: true,
                                    },
                                },
                            },
                            take: 1,
                        },
                    },
                },
            },
        });

        const activity = recentSites.map(site => ({
            id: site.id,
            action: 'created_site',
            siteName: site.name,
            user: site.organization.organizationUsers[0]?.user?.email || 'Unknown',
            timestamp: site.createdAt,
        }));

        res.json({
            status: 'success',
            data: activity,
        });
    } catch (error) {
        console.error('Error fetching activity:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch activity',
        });
    }
});

// User Management Actions

const updateUserSchema = z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    role: z.enum(['SUPER_ADMIN', 'ADMIN', 'USER']).optional(),
    status: z.enum(['ACTIVE', 'SUSPENDED', 'BANNED']).optional(),
});

/**
 * PUT /api/v1/admin/users/:id
 * Update user details
 */
router.put('/users/:id', async (req: Request, res: Response) => {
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

        // Check if email is being changed and if it's already taken
        if (updates.email) {
            const existing = await prisma.user.findFirst({
                where: {
                    email: updates.email,
                    id: { not: id },
                },
            });

            if (existing) {
                return res.status(409).json({
                    status: 'error',
                    message: 'Email already in use',
                });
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

        res.json({
            status: 'success',
            data: updatedUser,
            message: 'User updated successfully',
        });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update user',
        });
    }
});

/**
 * DELETE /api/v1/admin/users/:id
 * Delete a user
 */
router.delete('/users/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // Prevent self-deletion
        const adminUserId = (req as any).userId;
        if (id === adminUserId) {
            return res.status(400).json({
                status: 'error',
                message: 'Cannot delete your own account',
            });
        }

        await prisma.user.delete({
            where: { id },
        });

        res.json({
            status: 'success',
            message: 'User deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to delete user',
        });
    }
});

/**
 * POST /api/v1/admin/users/:id/ban
 * Ban a user
 */
router.post('/users/:id/ban', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.update({
            where: { id },
            data: { status: 'BANNED' },
            select: {
                id: true,
                email: true,
                name: true,
                status: true,
            },
        });

        res.json({
            status: 'success',
            data: user,
            message: 'User banned successfully',
        });
    } catch (error) {
        console.error('Error banning user:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to ban user',
        });
    }
});

/**
 * POST /api/v1/admin/users/:id/suspend
 * Suspend a user
 */
router.post('/users/:id/suspend', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.update({
            where: { id },
            data: { status: 'SUSPENDED' },
            select: {
                id: true,
                email: true,
                name: true,
                status: true,
            },
        });

        res.json({
            status: 'success',
            data: user,
            message: 'User suspended successfully',
        });
    } catch (error) {
        console.error('Error suspending user:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to suspend user',
        });
    }
});

/**
 * POST /api/v1/admin/users/:id/activate
 * Activate a user
 */
router.post('/users/:id/activate', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.update({
            where: { id },
            data: { status: 'ACTIVE' },
            select: {
                id: true,
                email: true,
                name: true,
                status: true,
            },
        });

        res.json({
            status: 'success',
            data: user,
            message: 'User activated successfully',
        });
    } catch (error) {
        console.error('Error activating user:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to activate user',
        });
    }
});

// Site Management Actions

/**
 * DELETE /api/v1/admin/sites/:id
 * Delete a site (soft delete - set status to DELETED)
 */
router.delete('/sites/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // Update status to DELETED instead of hard delete
        await prisma.site.update({
            where: { id },
            data: { status: 'DELETED' },
        });

        res.json({
            status: 'success',
            message: 'Site deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting site:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to delete site',
        });
    }
});

/**
 * POST /api/v1/admin/sites/:id/suspend
 * Suspend a site
 */
router.post('/sites/:id/suspend', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const site = await prisma.site.update({
            where: { id },
            data: { status: 'SUSPENDED' },
            include: {
                template: {
                    select: {
                        name: true,
                        type: true,
                    },
                },
            },
        });

        res.json({
            status: 'success',
            data: site,
            message: 'Site suspended successfully',
        });
    } catch (error) {
        console.error('Error suspending site:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to suspend site',
        });
    }
});

/**
 * POST /api/v1/admin/sites/:id/activate
 * Activate a site
 */
router.post('/sites/:id/activate', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const site = await prisma.site.update({
            where: { id },
            data: { status: 'ACTIVE' },
            include: {
                template: {
                    select: {
                        name: true,
                        type: true,
                    },
                },
            },
        });

        res.json({
            status: 'success',
            data: site,
            message: 'Site activated successfully',
        });
    } catch (error) {
        console.error('Error activating site:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to activate site',
        });
    }
});

/**
 * PUT /api/v1/admin/sites/:id
 * Update site details (admin)
 */
router.put('/sites/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, slug } = req.body;

        const updates: any = {};
        if (name) updates.name = name;
        if (slug) updates.slug = slug;

        const site = await prisma.site.update({
            where: { id },
            data: updates,
            include: {
                template: {
                    select: {
                        name: true,
                        type: true,
                    },
                },
            },
        });

        res.json({
            status: 'success',
            data: site,
            message: 'Site updated successfully',
        });
    } catch (error) {
        console.error('Error updating site:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update site',
        });
    }
});

export default router;
