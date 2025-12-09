import { Router, Request, Response } from 'express';
import { prisma } from '@demo-saas/database';
import { z } from 'zod';
import { compare } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '@demo-saas/config';
import { auditLoggingService } from '../services/auditLoggingService';
import { EncryptionService } from '../services/encryptionService';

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

        // Create session in database to satisfy auth middleware
        await prisma.session.create({
            data: {
                userId: user.id,
                token,
                expiresAt,
            },
        });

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
 * Get platform statistics with growth metrics
 */
router.get('/stats', async (req: Request, res: Response) => {
    try {
        // Get current date ranges
        const now = new Date();
        const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const last60Days = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

        // Get counts from database
        const [
            userCount,
            siteCount,
            orgCount,
            templateCount,
            usersLast30Days,
            usersPrevious30Days,
            sitesLast30Days,
            sitesPrevious30Days,
        ] = await Promise.all([
            prisma.user.count(),
            prisma.site.count(),
            prisma.organization.count(),
            prisma.template.count({ where: { isActive: true } }),
            // Users in last 30 days
            prisma.user.count({
                where: { createdAt: { gte: last30Days } },
            }),
            // Users in previous 30 days (30-60 days ago)
            prisma.user.count({
                where: {
                    createdAt: {
                        gte: last60Days,
                        lt: last30Days,
                    },
                },
            }),
            // Sites in last 30 days
            prisma.site.count({
                where: { createdAt: { gte: last30Days } },
            }),
            // Sites in previous 30 days  
            prisma.site.count({
                where: {
                    createdAt: {
                        gte: last60Days,
                        lt: last30Days,
                    },
                },
            }),
        ]);

        // Get sites by environment
        const demoSites = await prisma.site.count({
            where: { environment: 'DEMO', status: 'ACTIVE' },
        });

        const productionSites = await prisma.site.count({
            where: { environment: 'PRODUCTION', status: 'ACTIVE' },
        });

        // Calculate growth percentages
        const userGrowth = usersPrevious30Days > 0
            ? Math.round(((usersLast30Days - usersPrevious30Days) / usersPrevious30Days) * 100)
            : usersLast30Days > 0 ? 100 : 0;

        const siteGrowth = sitesPrevious30Days > 0
            ? Math.round(((sitesLast30Days - sitesPrevious30Days) / sitesPrevious30Days) * 100)
            : sitesLast30Days > 0 ? 100 : 0;

        // Template usage stats
        const templateStats = await prisma.site.groupBy({
            by: ['templateId'],
            _count: true,
            orderBy: {
                _count: {
                    templateId: 'desc',
                },
            },
        });

        const stats = {
            totalUsers: userCount,
            totalSites: siteCount,
            activeSites: productionSites,
            demoSites,
            totalOrganizations: orgCount,
            activeTemplates: templateCount,
            revenue: 12450, // Mock - integrate with payment system
            growth: {
                users: userGrowth,
                sites: siteGrowth,
                revenue: 23, // Mock
            },
            recentGrowth: {
                usersLast30Days,
                sitesLast30Days,
            },
            templateUsage: templateStats.slice(0, 5),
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
 * Get all users with pagination, search, and filters
 */
router.get('/users', async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search as string;
        const role = req.query.role as string;
        const status = req.query.status as string;

        // Build where clause
        const where: any = {};

        // Search by name or email
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
            ];
        }

        // Filter by role
        if (role && ['SUPER_ADMIN', 'ADMIN', 'USER'].includes(role)) {
            where.role = role;
        }

        // Filter by status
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
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch users',
        });
    }
});

/**
 * GET /api/v1/admin/sites
 * Get all sites with pagination, search, and filters
 */
router.get('/sites', async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search as string;
        const environment = req.query.environment as string;
        const status = req.query.status as string;
        const templateType = req.query.templateType as string;

        // Build where clause
        const where: any = {};

        // Search by site name or slug
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { slug: { contains: search, mode: 'insensitive' } },
            ];
        }

        // Filter by environment
        if (environment && ['DEMO', 'PRODUCTION'].includes(environment)) {
            where.environment = environment;
        }

        // Filter by status  
        if (status && ['ACTIVE', 'SUSPENDED', 'DELETED'].includes(status)) {
            where.status = status;
        }

        // Filter by template type
        if (templateType) {
            where.template = {
                type: templateType,
            };
        }

        const [sites, totalCount] = await Promise.all([
            prisma.site.findMany({
                skip,
                take: limit,
                where,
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
            prisma.site.count({ where }),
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
                filters: {
                    search: search || null,
                    environment: environment || null,
                    status: status || null,
                    templateType: templateType || null,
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

/**
 * GET /api/v1/admin/audit-logs
 * Get audit logs with filters
 */
router.get('/audit-logs', async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const resource = req.query.resource as string;
        const action = req.query.action as string;
        const userId = req.query.userId as string;

        const { logs, total } = await auditLoggingService.getAuditLogs(undefined, {
            page,
            limit,
            resource,
            action,
            userId,
        });

        const result = {
            logs,
            pagination: {
                page,
                limit,
                totalCount: total,
                totalPages: Math.ceil(total / limit),
            }
        };

        res.json({
            status: 'success',
            data: result,
        });
    } catch (error) {
        console.error('Error fetching audit logs:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch audit logs',
        });
    }
});

// Super Admin - Advanced Site Configuration

const globalStylesSchema = z.object({
    maxWidth: z.string().optional(),
    gridColumns: z.number().min(12).max(24).optional(),
    breakpoints: z.object({
        mobile: z.number().optional(),
        tablet: z.number().optional(),
        desktop: z.number().optional(),
    }).optional(),
});

const apiKeysSchema = z.object({
    googleAnalytics: z.string().optional(),
    googleTagManager: z.string().optional(),
    facebookPixel: z.string().optional(),
    aiApiKey: z.string().optional(),
});

const customCodeSchema = z.object({
    customCSS: z.string().optional(),
    customJS: z.string().optional(),
    headScripts: z.array(z.string()).optional(),
    bodyScripts: z.array(z.string()).optional(),
});

/**
 * PUT /api/v1/admin/sites/:id/global-styles
 * Update global style variables (SUPER ADMIN ONLY)
 */
router.put('/sites/:id/global-styles', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const validation = globalStylesSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validation.error.errors,
            });
        }

        let config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
        });

        if (!config) {
            config = await prisma.siteConfiguration.create({
                data: {
                    siteId: id,
                    globalStyles: validation.data,
                },
            });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: {
                    globalStyles: validation.data,
                    lastUpdatedBy: (req as any).userId,
                },
            });
        }

        res.json({
            status: 'success',
            data: config,
            message: 'Global styles updated successfully',
        });
    } catch (error) {
        console.error('Error updating global styles:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update global styles',
        });
    }
});

/**
 * PUT /api/v1/admin/sites/:id/api-keys
 * Update API keys (SUPER ADMIN ONLY - keys are encrypted)
 */
router.put('/sites/:id/api-keys', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const validation = apiKeysSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validation.error.errors,
            });
        }

        // Encrypt sensitive keys before storing
        const encryptedKeys: any = {};

        if (validation.data.googleAnalytics) {
            encryptedKeys.googleAnalytics = EncryptionService.encrypt(validation.data.googleAnalytics);
        }
        if (validation.data.googleTagManager) {
            encryptedKeys.googleTagManager = EncryptionService.encrypt(validation.data.googleTagManager);
        }
        if (validation.data.facebookPixel) {
            encryptedKeys.facebookPixel = EncryptionService.encrypt(validation.data.facebookPixel);
        }
        if (validation.data.aiApiKey) {
            encryptedKeys.aiApiKey = EncryptionService.encrypt(validation.data.aiApiKey);
        }

        let config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
        });

        if (!config) {
            config = await prisma.siteConfiguration.create({
                data: {
                    siteId: id,
                    apiKeys: encryptedKeys,
                },
            });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: {
                    apiKeys: encryptedKeys,
                    lastUpdatedBy: (req as any).userId,
                },
            });
        }

        res.json({
            status: 'success',
            message: 'API keys updated successfully (encrypted)',
        });
    } catch (error) {
        console.error('Error updating API keys:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update API keys',
        });
    }
});

/**
 * PUT /api/v1/admin/sites/:id/custom-code
 * Submit custom CSS/JS for review (SUPER ADMIN ONLY)
 */
router.put('/sites/:id/custom-code', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const validation = customCodeSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validation.error.errors,
            });
        }

        // Add security checks
        const codeData = {
            ...validation.data,
            approved: false, // Requires manual review
            sandboxed: true,
            submittedAt: new Date(),
            submittedBy: (req as any).userId,
        };

        let config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
        });

        if (!config) {
            config = await prisma.siteConfiguration.create({
                data: {
                    siteId: id,
                    customCode: codeData,
                },
            });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: {
                    customCode: codeData,
                    lastUpdatedBy: (req as any).userId,
                },
            });
        }

        res.json({
            status: 'success',
            data: { approved: false, requiresReview: true },
            message: 'Custom code submitted for review',
        });
    } catch (error) {
        console.error('Error submitting custom code:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to submit custom code',
        });
    }
});

/**
 * GET /api/v1/admin/sites/:id/advanced-config
 * Get advanced configuration (SUPER ADMIN ONLY)
 */
router.get('/sites/:id/advanced-config', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
            select: {
                id: true,
                globalStyles: true,
                apiKeys: true, // Return encrypted
                customCode: true,
                updatedAt: true,
                lastUpdatedBy: true,
            },
        });

        res.json({
            status: 'success',
            data: config || null,
        });
    } catch (error) {
        console.error('Error fetching advanced config:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch configuration',
        });
    }
});


/**
 * GET /api/v1/admin/orders
 * Get all orders/payments with details
 */
router.get('/orders', async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const skip = (page - 1) * limit;

        const [payments, totalCount] = await Promise.all([
            prisma.payment.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    organization: {
                        include: {
                            organizationUsers: {
                                where: { role: 'OWNER' },
                                include: {
                                    user: {
                                        select: {
                                            id: true,
                                            name: true,
                                            email: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                    site: {
                        include: {
                            domains: {
                                where: { isPrimary: true },
                            },
                            hostingConfig: true,
                            template: {
                                select: {
                                    name: true,
                                    type: true,
                                },
                            },
                        },
                    },
                    subscription: {
                        include: {
                            plan: true,
                        },
                    },
                },
            }),
            prisma.payment.count(),
        ]);

        const formattedPayments = payments.map(payment => {
            const user = payment.organization.organizationUsers[0]?.user;
            const domain = payment.site?.domains[0]?.domain;

            return {
                id: payment.id,
                amount: payment.amount,
                currency: payment.currency,
                status: payment.status,
                method: payment.method,
                provider: payment.provider,
                createdAt: payment.createdAt,
                invoiceNumber: payment.invoiceNumber,

                user: user ? {
                    name: user.name,
                    email: user.email,
                    id: user.id
                } : null,

                site: payment.site ? {
                    name: payment.site.name,
                    slug: payment.site.slug,
                    domain: domain || null,
                    template: payment.site.template.name,
                    hosting: payment.site.hostingConfig ? 'Custom/Dedicated' : payment.site.hostingType,
                    environment: payment.site.environment
                } : null,

                subscription: payment.subscription ? {
                    plan: payment.subscription.plan.name,
                    period: payment.subscription.plan.interval
                } : null
            };
        });

        res.json({
            status: 'success',
            data: {
                orders: formattedPayments,
                pagination: {
                    page,
                    limit,
                    totalCount,
                    totalPages: Math.ceil(totalCount / limit),
                }
            },
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch orders',
        });
    }
});

export default router;
