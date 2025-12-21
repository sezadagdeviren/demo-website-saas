import { Router, Request, Response } from 'express';
import { prisma } from '@demo-saas/database';
import { authenticate } from '../middleware/authMiddleware';
import { z } from 'zod';
import { auditLoggingService } from '../services/auditLoggingService';

const router = Router();

// Validation schema
const createSiteSchema = z.object({
    templateId: z.string().min(1, 'Template ID is required'),
    name: z.string().min(3, 'Site name must be at least 3 characters').max(50),
    slug: z.string()
        .min(3, 'Slug must be at least 3 characters')
        .max(30)
        .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
    environment: z.enum(['DEMO', 'PRODUCTION']).optional().default('DEMO'),
});

/**
 * GET /api/v1/sites
 * Get all sites for the authenticated user's organization
 */
router.get('/', authenticate, async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        // Get user's organizations
        const userOrgs = await prisma.organizationUser.findMany({
            where: { userId },
            select: { organizationId: true },
        });

        const orgIds = userOrgs.map((org) => org.organizationId);

        // Get sites
        const sites = await prisma.site.findMany({
            where: {
                organizationId: { in: orgIds },
            },
            include: {
                template: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({
            status: 'success',
            data: sites,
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
 * POST /api/v1/sites
 * Create a new site
 */
router.post('/', authenticate, async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        // Validate request body
        const validationResult = createSiteSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validationResult.error.errors,
            });
        }

        const { templateId, name, slug, environment } = validationResult.data;

        // Get user's primary organization
        const userOrg = await prisma.organizationUser.findFirst({
            where: { userId },
            orderBy: { createdAt: 'asc' },
        });

        if (!userOrg) {
            return res.status(404).json({
                status: 'error',
                message: 'No organization found for user',
            });
        }

        // Check if template exists
        const template = await prisma.template.findUnique({
            where: { id: templateId },
        });

        if (!template) {
            return res.status(404).json({
                status: 'error',
                message: 'Template not found',
            });
        }

        // Check if slug is already taken in this organization
        const existingSite = await prisma.site.findFirst({
            where: {
                organizationId: userOrg.organizationId,
                slug,
                environment,
            },
        });

        if (existingSite) {
            return res.status(409).json({
                status: 'error',
                message: 'A site with this slug already exists',
            });
        }

        // Create the site
        const site = await prisma.site.create({
            data: {
                organizationId: userOrg.organizationId,
                templateId,
                name,
                slug,
                environment,
            },
            include: {
                template: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                    },
                },
            },
        });

        // Audit log
        await auditLoggingService.logEvent({
            organizationId: userOrg.organizationId,
            userId,
            action: 'SITE_CREATED',
            resource: 'Site',
            resourceId: site.id,
            metadata: {
                name: site.name,
                template: site.template.name,
                environment: site.environment,
            },
        });

        res.status(201).json({
            status: 'success',
            data: site,
            message: 'Site created successfully',
        });
    } catch (error) {
        console.error('Error creating site:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to create site',
        });
    }
});

/**
 * GET /api/v1/sites/:id
 * Get a specific site
 */
router.get('/:id', authenticate, async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        // Get user's organizations
        const userOrgs = await prisma.organizationUser.findMany({
            where: { userId },
            select: { organizationId: true },
        });

        const orgIds = userOrgs.map((org) => org.organizationId);

        const site = await prisma.site.findFirst({
            where: {
                id,
                organizationId: { in: orgIds },
            },
            include: {
                template: true,
                configuration: true,
                domains: true,
            },
        });

        if (!site) {
            return res.status(404).json({
                status: 'error',
                message: 'Site not found',
            });
        }

        res.json({
            status: 'success',
            data: site,
        });
    } catch (error) {
        console.error('Error fetching site:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch site',
        });
    }
});

// Validation schema for update
const updateSiteSchema = z.object({
    name: z.string().min(3, 'Site name must be at least 3 characters').max(50).optional(),
    slug: z.string()
        .min(3, 'Slug must be at least 3 characters')
        .max(30)
        .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
        .optional(),
});

/**
 * PUT /api/v1/sites/:id
 * Update a site
 */
router.put('/:id', authenticate, async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        // Validate request body
        const validationResult = updateSiteSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validationResult.error.errors,
            });
        }

        // Get user's organizations
        const userOrgs = await prisma.organizationUser.findMany({
            where: { userId },
            select: { organizationId: true },
        });

        const orgIds = userOrgs.map((org) => org.organizationId);

        // Check if site exists and user has access
        const site = await prisma.site.findFirst({
            where: {
                id,
                organizationId: { in: orgIds },
            },
        });

        if (!site) {
            return res.status(404).json({
                status: 'error',
                message: 'Site not found',
            });
        }

        const { name, slug } = validationResult.data;

        // If slug is being changed, check if it's already taken
        if (slug && slug !== site.slug) {
            const existingSite = await prisma.site.findFirst({
                where: {
                    organizationId: site.organizationId,
                    slug,
                    environment: site.environment,
                    id: { not: id },
                },
            });

            if (existingSite) {
                return res.status(409).json({
                    status: 'error',
                    message: 'A site with this slug already exists',
                });
            }
        }

        // Update the site
        const updatedSite = await prisma.site.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(slug && { slug }),
            },
            include: {
                template: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                    },
                },
            },
        });

        res.json({
            status: 'success',
            data: updatedSite,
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
 * DELETE /api/v1/sites/:id
 * Delete a site
 */
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        // Get user's organizations
        const userOrgs = await prisma.organizationUser.findMany({
            where: { userId },
            select: { organizationId: true },
        });

        const orgIds = userOrgs.map((org) => org.organizationId);

        // Check if site exists and user has access
        const site = await prisma.site.findFirst({
            where: {
                id,
                organizationId: { in: orgIds },
            },
        });

        if (!site) {
            return res.status(404).json({
                status: 'error',
                message: 'Site not found',
            });
        }

        // Delete the site
        await prisma.site.delete({
            where: { id },
        });

        // Audit log
        await auditLoggingService.logEvent({
            organizationId: site.organizationId,
            userId,
            action: 'SITE_DELETED',
            resource: 'Site',
            resourceId: id,
            metadata: {
                name: site.name,
                slug: site.slug,
            },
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
 * GET /api/v1/sites/public/:slug
 * Get site configuration for public access (no auth required)
 */
router.get('/public/:slug', async (req: Request, res: Response) => {
    try {
        const { slug } = req.params;

        const site = await prisma.site.findFirst({
            where: {
                slug,
                status: 'ACTIVE',
            },
            include: {
                template: true,
                configuration: {
                    select: {
                        brandSettings: true,
                        visualContent: true,
                        blockOrder: true,
                        typography: true,
                        customCode: true,
                        contentData: true,
                        seo: true,
                        analytics: true,
                    }
                },
            },
        });

        if (!site) {
            return res.status(404).json({
                status: 'error',
                message: 'Site not found',
            });
        }

        res.json({
            status: 'success',
            data: site,
        });
    } catch (error) {
        console.error('Error fetching public site:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch site data',
        });
    }
});

export default router;
