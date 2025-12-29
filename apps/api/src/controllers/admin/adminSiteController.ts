import { Response } from 'express';
import { prisma } from '@demo-saas/database';
import { z } from 'zod';
import { auditLoggingService } from '../../services/auditLoggingService';
import { EncryptionService } from '../../services/encryptionService';
import { AuthenticatedRequest } from '../../middleware/authMiddleware';


const globalStylesSchema = z.object({
    maxWidth: z.string().optional(),
    gridColumns: z.number().min(12).max(24).optional(),
    breakpoints: z.object({
        mobile: z.number().optional(),
        tablet: z.number().optional(),
        desktop: z.number().optional(),
    }).optional(),
    colors: z.object({
        primary: z.string().optional(),
        secondary: z.string().optional(),
        accent: z.string().optional(),
        background: z.string().optional(),
        text: z.string().optional(),
    }).optional(),
});

const brandSettingsSchema = z.object({
    logoUrl: z.string().url().optional(),
    faviconUrl: z.string().url().optional(),
    brandName: z.string().optional(),
    address: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email().optional(),
    socialLinks: z.record(z.string().url()).optional(),
});

const typographySchema = z.object({
    primaryFont: z.string().optional(),
    secondaryFont: z.string().optional(),
    headingsFont: z.string().optional(),
    baseSize: z.number().optional(),
    googleFonts: z.array(z.string()).optional(), // List of font names to load from Google Fonts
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

export const getSites = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search as string;
        const environment = req.query.environment as string;
        const status = req.query.status as string;
        const templateType = req.query.templateType as string;

        const where: any = {};

        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { slug: { contains: search, mode: 'insensitive' } },
            ];
        }

        if (environment && ['DEMO', 'PRODUCTION'].includes(environment)) {
            where.environment = environment;
        }

        if (status && ['ACTIVE', 'SUSPENDED', 'DELETED'].includes(status)) {
            where.status = status;
        }

        if (templateType) {
            where.template = { type: templateType };
        }

        const [sites, totalCount] = await Promise.all([
            prisma.site.findMany({
                skip,
                take: limit,
                where,
                orderBy: { createdAt: 'desc' },
                include: {
                    template: { select: { name: true, type: true } },
                    user: { select: { name: true, email: true, companyName: true } },
                    domains: {
                        where: { isPrimary: true },
                        take: 1
                    }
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
                filters: { search: search || null, environment: environment || null, status: status || null, templateType: templateType || null },
            },
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch sites' });
    }
};

export const getSiteDetails = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const site = await prisma.site.findUnique({
            where: { id },
            include: {
                template: true,
                configuration: true,
                domains: true,
            },
        });

        if (!site) {
            return res.status(404).json({ status: 'error', message: 'Site not found' });
        }

        res.json({ status: 'success', data: site });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch site details' });
    }
};

export const updateSite = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { name, slug } = req.body;
        const updates: any = {};
        if (name) updates.name = name;
        if (slug) updates.slug = slug;

        const site = await prisma.site.update({
            where: { id },
            data: updates,
            include: { template: { select: { name: true, type: true } } },
        });

        res.json({ status: 'success', data: site, message: 'Site updated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update site' });
    }
};

export const deleteSite = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const site = await prisma.site.findUnique({ where: { id } });
        await prisma.site.update({ where: { id }, data: { status: 'DELETED' } });

        if (site) {
            await auditLoggingService.logEvent({
                userId: req.userId!,
                action: 'SITE_DELETED_ADMIN',
                resource: 'Site',
                resourceId: id,
            });
        }
        res.json({ status: 'success', message: 'Site deleted successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to delete site' });
    }
};

export const suspendSite = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const site = await prisma.site.update({
            where: { id },
            data: { status: 'SUSPENDED' },
            include: { template: { select: { name: true, type: true } } },
        });

        await auditLoggingService.logEvent({
            userId: req.userId!,
            action: 'SETTINGS_UPDATED',
            resource: 'GlobalSetting',
            metadata: { updatedFields: Object.keys(req.body) }
        });

        await auditLoggingService.logEvent({
            userId: req.userId!,
            action: 'SITE_SUSPENDED',
            resource: 'Site',
            resourceId: id,
        });

        res.json({ status: 'success', data: site, message: 'Site suspended successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to suspend site' });
    }
};

export const activateSite = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const site = await prisma.site.update({
            where: { id },
            data: { status: 'ACTIVE' },
            include: { template: { select: { name: true, type: true } } },
        });

        res.json({ status: 'success', data: site, message: 'Site activated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to activate site' });
    }
};

export const updateGlobalStyles = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const validation = globalStylesSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ status: 'error', message: 'Validation failed', errors: validation.error.errors });
        }

        let config = await prisma.siteConfiguration.findFirst({ where: { siteId: id } });
        if (!config) {
            config = await prisma.siteConfiguration.create({ data: { siteId: id, globalStyles: validation.data } });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: { globalStyles: validation.data, lastUpdatedBy: req.userId! }
            });
        }
        res.json({ status: 'success', data: config, message: 'Global styles updated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update global styles' });
    }
};

export const updateBrandSettings = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const validation = brandSettingsSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ status: 'error', message: 'Validation failed', errors: validation.error.errors });
        }

        let config = await prisma.siteConfiguration.findFirst({ where: { siteId: id } });
        if (!config) {
            config = await prisma.siteConfiguration.create({ data: { siteId: id, brandSettings: validation.data } });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: { brandSettings: validation.data, lastUpdatedBy: req.userId! }
            });
        }
        res.json({ status: 'success', data: config, message: 'Brand settings updated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update brand settings' });
    }
};

export const updateTypography = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const validation = typographySchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ status: 'error', message: 'Validation failed', errors: validation.error.errors });
        }

        let config = await prisma.siteConfiguration.findFirst({ where: { siteId: id } });
        if (!config) {
            config = await prisma.siteConfiguration.create({ data: { siteId: id, typography: validation.data } });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: { typography: validation.data, lastUpdatedBy: req.userId! }
            });
        }
        res.json({ status: 'success', data: config, message: 'Typography settings updated successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update typography settings' });
    }
};

export const updateApiKeys = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const validation = apiKeysSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ status: 'error', message: 'Validation failed', errors: validation.error.errors });
        }

        const encryptedKeys: any = {};
        if (validation.data.googleAnalytics) encryptedKeys.googleAnalytics = EncryptionService.encrypt(validation.data.googleAnalytics);
        if (validation.data.googleTagManager) encryptedKeys.googleTagManager = EncryptionService.encrypt(validation.data.googleTagManager);
        if (validation.data.facebookPixel) encryptedKeys.facebookPixel = EncryptionService.encrypt(validation.data.facebookPixel);
        if (validation.data.aiApiKey) encryptedKeys.aiApiKey = EncryptionService.encrypt(validation.data.aiApiKey);

        let config = await prisma.siteConfiguration.findFirst({ where: { siteId: id } });
        if (!config) {
            config = await prisma.siteConfiguration.create({ data: { siteId: id, apiKeys: encryptedKeys } });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: { apiKeys: encryptedKeys, lastUpdatedBy: req.userId! }
            });
        }
        res.json({ status: 'success', message: 'API keys updated successfully (encrypted)' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update API keys' });
    }
};

export const updateCustomCode = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const validation = customCodeSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ status: 'error', message: 'Validation failed', errors: validation.error.errors });
        }

        const codeData = {
            ...validation.data,
            approved: false,
            sandboxed: true,
            submittedAt: new Date(),
            submittedBy: req.userId!,
            lastUpdatedBy: req.userId!,
        };

        let config = await prisma.siteConfiguration.findFirst({ where: { siteId: id } });
        if (!config) {
            config = await prisma.siteConfiguration.create({ data: { siteId: id, customCode: codeData } });
        } else {
            config = await prisma.siteConfiguration.update({
                where: { id: config.id },
                data: { customCode: codeData, lastUpdatedBy: req.userId! }
            });
        }
        res.json({ status: 'success', data: { approved: false, requiresReview: true }, message: 'Custom code submitted for review' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to submit custom code' });
    }
};

export const getAdvancedConfig = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;
        const config = await prisma.siteConfiguration.findFirst({
            where: { siteId: id },
            select: { id: true, globalStyles: true, apiKeys: true, customCode: true, updatedAt: true, lastUpdatedBy: true }
        });
        res.json({ status: 'success', data: config || null });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch configuration' });
    }
};
