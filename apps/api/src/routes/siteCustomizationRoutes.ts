import { Router, Request, Response } from 'express';
import { prisma } from '@demo-saas/database';
import { z } from 'zod';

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
    headingFont: z.enum(['Inter', 'Roboto', 'Montserrat', 'Playfair', 'Open Sans']),
    bodyFont: z.enum(['Inter', 'Roboto', 'Montserrat', 'Open Sans']),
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
