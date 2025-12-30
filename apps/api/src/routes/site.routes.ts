import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { success, error } from '../utils/response';
import { dockerService } from '../services/dockerService';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET as string;

// Auth Middleware (Site creation needs a user)
const authenticate = async (req: any, res: any, next: any) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json(error('Unauthorized'));

        const decoded = jwt.verify(token, JWT_SECRET) as any;
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json(error('Unauthorized'));
    }
};

// Generic update for site config parts
const updateSiteConfig = async (siteId: string, part: string, data: unknown) => {
    return await prisma.siteConfiguration.upsert({
        where: { siteId },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        update: { [part]: data as any },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        create: { siteId, [part]: data as any }
    });
};

router.post('/', authenticate, async (req, res) => {
    try {
        const { templateId, name, slug, environment } = req.body;
        const userId = (req as any).user.id;

        if (!templateId || !name || !slug) {
            return res.status(400).json(error('Missing required fields'));
        }

        // 1. Siteyi Oluştur
        const site = await prisma.site.create({
            data: {
                templateId,
                userId,
                name,
                slug,
                environment: environment || 'DEMO',
                status: 'ACTIVE',
                deploymentStatus: 'ACTIVE'
            }
        });

        // 2. Varsayılan Konfigürasyonu Oluştur
        await prisma.siteConfiguration.create({
            data: {
                siteId: site.id,
                primaryColor: '#6d28d9',
                secondaryColor: '#4f46e5',
                fontFamily: 'Inter',
                logoUrl: null,
                faviconUrl: null
            }
        });

        // 3. Docker/Traefik Üzerinde Provisioning Başlat (Shared App Modu)
        const { domain } = req.body;
        try {
            await dockerService.createSiteContainer({
                siteId: site.id,
                templateId,
                slug: site.slug,
                domain: domain // Müşterinin girdiği alan adını geçiriyoruz
            });
        } catch (provisionError) {
            console.error('Provisioning failed but site was created:', provisionError);
        }

        res.status(201).json(success(site));
    } catch (err: any) {
        console.error('Error creating site:', err);
        if (err.code === 'P2002') {
            return res.status(400).json(error('Bu slug zaten kullanımda.'));
        }
        res.status(500).json(error('Failed to create site'));
    }
});

router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const skip = (page - 1) * limit;

        const [sites, totalCount] = await Promise.all([
            prisma.site.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { email: true, name: true, companyName: true } },
                    template: true,
                    domains: true
                }
            }),
            prisma.site.count()
        ]);

        res.json(success({
            sites,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit)
            }
        }));
    } catch (err) {
        console.error('Failed to fetch sites:', err);
        res.status(500).json(error('Failed to fetch sites'));
    }
});

router.get('/:id', async (req, res) => {
    try {
        const site = await prisma.site.findUnique({
            where: { id: req.params.id },
            include: {
                user: { select: { email: true, name: true, companyName: true } },
                template: true,
                domains: true
            }
        });

        if (!site) {
            return res.status(404).json(error('Site not found'));
        }

        res.json(success(site));
    } catch (err) {
        console.error('Error fetching site:', err);
        res.status(500).json(error('Failed to fetch site details'));
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await prisma.site.delete({
            where: { id: req.params.id }
        });
        res.json(success({ message: 'Site deleted successfully' }));
    } catch (err) {
        res.status(500).json(error('Failed to delete site'));
    }
});

router.post('/:id/suspend', async (req, res) => {
    try {
        const site = await prisma.site.update({
            where: { id: req.params.id },
            data: { status: 'SUSPENDED' }
        });
        res.json(success(site));
    } catch (err) {
        res.status(500).json(error('Failed to suspend site'));
    }
});

router.post('/:id/activate', async (req, res) => {
    try {
        const site = await prisma.site.update({
            where: { id: req.params.id },
            data: { status: 'ACTIVE' }
        });
        res.json(success(site));
    } catch (err) {
        res.status(500).json(error('Failed to activate site'));
    }
});

router.get('/:id/advanced-config', async (req, res) => {
    try {
        const config = await prisma.siteConfiguration.findUnique({
            where: { siteId: req.params.id }
        });

        if (!config) {
            const newConfig = await prisma.siteConfiguration.create({
                data: {
                    siteId: req.params.id,
                    primaryColor: '#6d28d9',
                    secondaryColor: '#4f46e5',
                    fontFamily: 'Inter'
                }
            });
            return res.json(success(newConfig));
        }

        res.json(success(config));
    } catch (err) {
        res.status(500).json(error('Failed to fetch advanced config'));
    }
});

router.put('/:id/brand-settings', async (req, res) => {
    try {
        const { logoUrl, faviconUrl, primaryColor, secondaryColor, fontFamily } = req.body;
        const config = await prisma.siteConfiguration.upsert({
            where: { siteId: req.params.id },
            update: { logoUrl, faviconUrl, primaryColor, secondaryColor, fontFamily },
            create: { siteId: req.params.id, logoUrl, faviconUrl, primaryColor, secondaryColor, fontFamily }
        });
        res.json(success(config));
    } catch (err) {
        res.status(500).json(error('Failed to update brand settings'));
    }
});

router.put('/:id/typography', async (req, res) => {
    try {
        const config = await updateSiteConfig(req.params.id, 'typography', req.body);
        res.json(success(config));
    } catch (err) {
        res.status(500).json(error('Failed to update typography'));
    }
});

router.put('/:id/api-keys', async (req, res) => {
    try {
        const config = await updateSiteConfig(req.params.id, 'apiKeys', req.body);
        res.json(success(config));
    } catch (err) {
        res.status(500).json(error('Failed to update API keys'));
    }
});

router.put('/:id/custom-code', async (req, res) => {
    try {
        const config = await updateSiteConfig(req.params.id, 'customCode', req.body);
        res.json(success(config));
    } catch (err) {
        res.status(500).json(error('Failed to update custom code'));
    }
});

router.put('/:id/blocks', async (req, res) => {
    try {
        const config = await updateSiteConfig(req.params.id, 'blockOrder', req.body);
        res.json(success(config));
    } catch (err) {
        res.status(500).json(error('Failed to update blocks'));
    }
});

router.put('/:id/visual-content', async (req, res) => {
    try {
        const config = await updateSiteConfig(req.params.id, 'visualContent', req.body);
        res.json(success(config));
    } catch (err) {
        res.status(500).json(error('Failed to update visual content'));
    }
});

router.put('/:id/seo', async (req, res) => {
    try {
        const { seoTitle, seoDescription, seoKeywords } = req.body;
        const config = await prisma.siteConfiguration.upsert({
            where: { siteId: req.params.id },
            update: { seoTitle, seoDescription, seoKeywords },
            create: { siteId: req.params.id, seoTitle, seoDescription, seoKeywords }
        });
        res.json(success(config));
    } catch (err) {
        res.status(500).json(error('Failed to update SEO'));
    }
});

router.put('/:id/analytics', async (req, res) => {
    try {
        const config = await updateSiteConfig(req.params.id, 'analytics', req.body);
        res.json(success(config));
    } catch (err) {
        res.status(500).json(error('Failed to update analytics'));
    }
});

router.put('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const site = await prisma.site.update({
            where: { id: req.params.id },
            data: { status }
        });
        res.json(success(site));
    } catch (err) {
        res.status(500).json(error('Failed to update site status'));
    }
});

router.get('/:id/content', async (req, res) => {
    try {
        const config = await prisma.siteConfiguration.findUnique({
            where: { siteId: req.params.id }
        });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        res.json(success((config as any)?.contentData || {}));
    } catch (err) {
        console.error('Failed to fetch content:', err);
        res.status(500).json(error('Failed to fetch content'));
    }
});

router.put('/:id/content', async (req, res) => {
    try {
        const config = await updateSiteConfig(req.params.id, 'contentData', req.body);
        res.json(success(config));
    } catch (err) {
        res.status(500).json(error('Failed to update site content'));
    }
});

export default router;
