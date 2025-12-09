import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { auth, requireSuperAdmin } from '../middleware/authMiddleware';

const router = Router();

/**
 * @route   GET /api/v1/sites/:id/content
 * @desc    Get site content data
 * @access  Private (Site owner or Super Admin)
 */
router.get('/:id/content', auth, async (req, res) => {
    try {
        const { id } = req.params;

        const config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
        });

        if (!config) {
            return res.status(404).json({
                status: 'error',
                message: 'Site configuration not found',
            });
        }

        res.json({
            status: 'success',
            data: {
                contentData: config.contentData || {},
            },
        });
    } catch (error: any) {
        console.error('Error fetching content:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch content',
            error: error.message,
        });
    }
});

/**
 * @route   PUT /api/v1/sites/:id/content
 * @desc    Update site content data
 * @access  Private (Site owner or Super Admin)
 */
router.put('/:id/content', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { contentData } = req.body;

        // Validate contentData structure
        if (!contentData || typeof contentData !== 'object') {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid content data',
            });
        }

        // Update or create configuration
        const config = await prisma.siteConfiguration.upsert({
            where: { siteId: id },
            update: {
                contentData,
                updatedAt: new Date(),
            },
            create: {
                siteId: id,
                contentData,
            },
        });

        res.json({
            status: 'success',
            message: 'Content updated successfully',
            data: {
                contentData: config.contentData,
            },
        });
    } catch (error: any) {
        console.error('Error updating content:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update content',
            error: error.message,
        });
    }
});

/**
 * @route   PUT /api/v1/sites/:id/content/hero
 * @desc    Update hero section content
 * @access  Private
 */
router.put('/:id/content/hero', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const heroData = req.body;

        const config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
        });

        const currentContent = (config?.contentData as any) || {};
        const updatedContent = {
            ...currentContent,
            hero: heroData,
        };

        const updated = await prisma.siteConfiguration.upsert({
            where: { siteId: id },
            update: {
                contentData: updatedContent,
                updatedAt: new Date(),
            },
            create: {
                siteId: id,
                contentData: updatedContent,
            },
        });

        res.json({
            status: 'success',
            message: 'Hero section updated successfully',
            data: {
                hero: (updated.contentData as any)?.hero,
            },
        });
    } catch (error: any) {
        console.error('Error updating hero:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update hero section',
            error: error.message,
        });
    }
});

/**
 * @route   PUT /api/v1/sites/:id/content/about
 * @desc    Update about section content
 * @access  Private
 */
router.put('/:id/content/about', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const aboutData = req.body;

        const config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
        });

        const currentContent = (config?.contentData as any) || {};
        const updatedContent = {
            ...currentContent,
            about: aboutData,
        };

        const updated = await prisma.siteConfiguration.upsert({
            where: { siteId: id },
            update: {
                contentData: updatedContent,
                updatedAt: new Date(),
            },
            create: {
                siteId: id,
                contentData: updatedContent,
            },
        });

        res.json({
            status: 'success',
            message: 'About section updated successfully',
            data: {
                about: (updated.contentData as any)?.about,
            },
        });
    } catch (error: any) {
        console.error('Error updating about:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update about section',
            error: error.message,
        });
    }
});

/**
 * @route   PUT /api/v1/sites/:id/content/services
 * @desc    Update services section content
 * @access  Private
 */
router.put('/:id/content/services', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const servicesData = req.body;

        const config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
        });

        const currentContent = (config?.contentData as any) || {};
        const updatedContent = {
            ...currentContent,
            services: servicesData,
        };

        const updated = await prisma.siteConfiguration.upsert({
            where: { siteId: id },
            update: {
                contentData: updatedContent,
                updatedAt: new Date(),
            },
            create: {
                siteId: id,
                contentData: updatedContent,
            },
        });

        res.json({
            status: 'success',
            message: 'Services section updated successfully',
            data: {
                services: (updated.contentData as any)?.services,
            },
        });
    } catch (error: any) {
        console.error('Error updating services:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update services section',
            error: error.message,
        });
    }
});

/**
 * @route   PUT /api/v1/sites/:id/advanced-styles
 * @desc    Update advanced customization styles
 * @access  Private (Super Admin)
 */
router.put('/:id/advanced-styles', requireSuperAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { advancedStyles } = req.body;

        const updated = await prisma.siteConfiguration.upsert({
            where: { siteId: id },
            update: {
                advancedStyles,
                updatedAt: new Date(),
            },
            create: {
                siteId: id,
                advancedStyles,
            },
        });

        res.json({
            status: 'success',
            message: 'Advanced styles updated successfully',
            data: {
                advancedStyles: updated.advancedStyles,
            },
        });
    } catch (error: any) {
        console.error('Error updating advanced styles:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update advanced styles',
            error: error.message,
        });
    }
});

export default router;
