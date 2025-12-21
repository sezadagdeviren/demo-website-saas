import { Router, Request, Response } from 'express';
import { prisma } from '@demo-saas/database';
import { z } from 'zod';
import * as domainController from '../controllers/siteDomainController';

const router = Router();

// Validation schemas
const brandingSchema = z.object({
    primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format'),
    secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format'),
    logo: z.string().url().optional(),
    favicon: z.string().url().optional(),
});

const visualContentSchema = z.object({
    heroBanner: z.string().url().optional(),
    heroVideo: z.string().url().optional(),
    aboutImage: z.string().url().optional(),
    galleryImages: z.array(z.string().url()).optional(),
});

const blockOrderSchema = z.object({
    blocks: z.array(z.object({
        id: z.string(),
        order: z.number(),
        visible: z.boolean(),
    })),
});

const typographySchema = z.object({
    headingFont: z.string().min(1),
    bodyFont: z.string().min(1),
    baseSize: z.number().optional(),
    googleFonts: z.array(z.string()).optional(),
});

const contentDataSchema = z.record(z.any());

const customCodeSchema = z.object({
    customCSS: z.string().optional(),
    customJS: z.string().optional(),
    headScripts: z.array(z.string()).optional(),
    bodyScripts: z.array(z.string()).optional(),
});

const seoSchema = z.object({
    title: z.string().max(70).optional(),
    description: z.string().max(160).optional(),
    keywords: z.string().optional(),
    ogImage: z.string().url().optional(),
    noIndex: z.boolean().optional(),
});

const analyticsSchema = z.object({
    googleAnalyticsId: z.string().optional(),
    facebookPixelId: z.string().optional(),
    tagManagerId: z.string().optional(),
});

/**
 * PUT /api/v1/sites/:id/customization/branding
 * Update site branding (colors, logo, favicon)
 * Access: Site Owner/Admin
 */
router.put('/:id/customization/branding', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const validation = brandingSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validation.error.errors,
            });
        }

        // Get or create configuration
        let config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
        });

        if (!config) {
            config = await prisma.siteConfiguration.create({
                data: {
                    siteId: id,
                    brandSettings: validation.data,
                },
            });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: {
                    brandSettings: validation.data,
                    lastUpdatedBy: (req as any).userId,
                },
            });
        }

        res.json({
            status: 'success',
            data: config,
            message: 'Branding updated successfully',
        });
    } catch (error) {
        console.error('Error updating branding:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update branding',
        });
    }
});

/**
 * PUT /api/v1/sites/:id/customization/content
 * Update visual content (banners, videos, images)
 * Access: Site Owner/Admin
 */
router.put('/:id/customization/content', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const validation = visualContentSchema.safeParse(req.body);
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
                    visualContent: validation.data,
                },
            });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: {
                    visualContent: validation.data,
                    lastUpdatedBy: (req as any).userId,
                },
            });
        }

        res.json({
            status: 'success',
            data: config,
            message: 'Visual content updated successfully',
        });
    } catch (error) {
        console.error('Error updating content:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update content',
        });
    }
});

/**
 * PUT /api/v1/sites/:id/customization/blocks
 * Update block order and visibility
 * Access: Site Owner/Admin
 */
router.put('/:id/customization/blocks', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const validation = blockOrderSchema.safeParse(req.body);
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
                    blockOrder: validation.data,
                },
            });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: {
                    blockOrder: validation.data,
                    lastUpdatedBy: (req as any).userId,
                },
            });
        }

        res.json({
            status: 'success',
            data: config,
            message: 'Block order updated successfully',
        });
    } catch (error) {
        console.error('Error updating blocks:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update blocks',
        });
    }
});

/**
 * PUT /api/v1/sites/:id/customization/typography
 * Update typography settings
 * Access: Site Owner/Admin
 */
router.put('/:id/customization/typography', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const validation = typographySchema.safeParse(req.body);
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
                    typography: validation.data,
                },
            });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: {
                    typography: validation.data,
                    lastUpdatedBy: (req as any).userId,
                },
            });
        }

        res.json({
            status: 'success',
            data: config,
            message: 'Typography updated successfully',
        });
    } catch (error) {
        console.error('Error updating typography:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update typography',
        });
    }
});

/**
 * PUT /api/v1/sites/:id/customization/code
 * Update custom CSS/JS (Technic users)
 */
router.put('/:id/customization/code', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const validation = customCodeSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ status: 'error', message: 'Validation failed', errors: validation.error.errors });
        }

        let config = await prisma.siteConfiguration.findFirst({ where: { siteId: id } });
        if (!config) {
            config = await prisma.siteConfiguration.create({ data: { siteId: id, customCode: validation.data } });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: { customCode: validation.data, lastUpdatedBy: (req as any).userId }
            });
        }

        res.json({ status: 'success', data: config, message: 'Custom code updated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update custom code' });
    }
});

/**
 * PUT /api/v1/sites/:id/customization/content-data
 * Update site content data (block specific texts, etc)
 */
router.put('/:id/customization/content-data', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        // Basic validation for JSON record
        const validation = contentDataSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ status: 'error', message: 'Validation failed', errors: validation.error.errors });
        }

        let config = await prisma.siteConfiguration.findFirst({ where: { siteId: id } });
        if (!config) {
            config = await prisma.siteConfiguration.create({ data: { siteId: id, contentData: validation.data } });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: { contentData: validation.data, lastUpdatedBy: (req as any).userId }
            });
        }

        res.json({ status: 'success', data: config, message: 'Content data updated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update content data' });
    }
});

/**
 * PUT /api/v1/sites/:id/customization/seo
 * Update site SEO settings
 */
router.put('/:id/customization/seo', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const validation = seoSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ status: 'error', message: 'Validation failed', errors: validation.error.errors });
        }

        let config = await prisma.siteConfiguration.findFirst({ where: { siteId: id } });
        if (!config) {
            config = await prisma.siteConfiguration.create({ data: { siteId: id, seo: validation.data } });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: { seo: validation.data, lastUpdatedBy: (req as any).userId }
            });
        }

        res.json({ status: 'success', data: config, message: 'SEO settings updated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update SEO settings' });
    }
});

/**
 * PUT /api/v1/sites/:id/customization/analytics
 * Update site analytics settings
 */
router.put('/:id/customization/analytics', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const validation = analyticsSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ status: 'error', message: 'Validation failed', errors: validation.error.errors });
        }

        let config = await prisma.siteConfiguration.findFirst({ where: { siteId: id } });
        if (!config) {
            config = await prisma.siteConfiguration.create({ data: { siteId: id, analytics: validation.data } });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: { analytics: validation.data, lastUpdatedBy: (req as any).userId }
            });
        }

        res.json({ status: 'success', data: config, message: 'Analytics settings updated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update analytics settings' });
    }
});

/**
 * PUT /api/v1/sites/:id/status
 * Update site status (ACTIVE, SUSPENDED)
 */
router.put('/:id/status', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['ACTIVE', 'SUSPENDED'].includes(status)) {
            return res.status(400).json({ status: 'error', message: 'Invalid status' });
        }

        const site = await prisma.site.update({
            where: { id },
            data: { status }
        });

        res.json({ status: 'success', data: site, message: `Site ${status.toLowerCase()} successfully` });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update site status' });
    }
});

// Domain Management Routes
router.get('/:id/domains', domainController.getDomains);
router.post('/:id/domains', domainController.addDomain);
router.delete('/:id/domains/:domainId', domainController.deleteDomain);
router.post('/:id/domains/:domainId/verify', domainController.verifyDomain);

/**
 * GET /api/v1/sites/:id/customization
 * Get all customization settings for a site
 * Access: Site Owner/Admin
 */
router.get('/:id/customization', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
            select: {
                id: true,
                brandSettings: true,
                visualContent: true,
                blockOrder: true,
                typography: true,
                customCode: true,
                contentData: true,
                seo: true,
                analytics: true,
                updatedAt: true,
            },
        });

        res.json({
            status: 'success',
            data: config || {
                id: null,
                brandSettings: null,
                visualContent: null,
                blockOrder: null,
                typography: null,
                customCode: null,
            },
        });
    } catch (error) {
        console.error('Error fetching customization:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch customization',
        });
    }
});

export default router;
