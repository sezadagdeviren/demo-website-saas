import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { success, error } from '../utils/response';

const router = Router();

router.get('/health', (req, res) => {
    res.json(success({
        api: 'operational',
        database: 'operational',
        storage: 'operational',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        version: '2.0.0'
    }));
});

router.get('/stats', async (req, res) => {
    try {
        const [userCount, siteCount] = await Promise.all([
            prisma.user.count(),
            prisma.site.count()
        ]);

        res.json(success({
            totalUsers: userCount,
            totalSites: siteCount,
            revenue: 0,
            growth: {
                users: 12,
                sites: 8,
                revenue: 5
            }
        }));
    } catch (err) {
        res.status(500).json(error('Failed to fetch stats'));
    }
});

router.get('/stats/growth', (req, res) => {
    res.json(success([
        { name: 'Jun', users: 45, sites: 30 },
        { name: 'Jul', users: 52, sites: 35 },
        { name: 'Aug', users: 48, sites: 40 },
        { name: 'Sep', users: 70, sites: 55 },
        { name: 'Oct', users: 85, sites: 60 },
        { name: 'Nov', users: 92, sites: 65 },
        { name: 'Dec', users: 110, sites: 80 }
    ]));
});

router.get('/stats/revenue', (req, res) => {
    res.json(success([
        { name: 'Mon', revenue: 1200 },
        { name: 'Tue', revenue: 1900 },
        { name: 'Wed', revenue: 1500 },
        { name: 'Thu', revenue: 2100 },
        { name: 'Fri', revenue: 2400 },
        { name: 'Sat', revenue: 1800 },
        { name: 'Sun', revenue: 2800 }
    ]));
});

router.get('/stats/churn', (req, res) => {
    res.json(success({
        churnRate: 2.4,
        trend: 'down'
    }));
});

router.get('/activity', async (req, res) => {
    res.json(success([]));
});

router.get('/logs', async (req, res) => {
    res.json(success({
        logs: [],
        pagination: { page: 1, limit: 50, totalCount: 0, totalPages: 0 }
    }));
});

router.get('/settings', (req, res) => {
    res.json(success({
        platformName: 'Hyperion',
        maintenanceMode: false,
        allowRegistration: true,
        supportEmail: 'support@digitalcrossmarketing.com',
        version: '4.2.0'
    }));
});

router.get('/stats/top-templates', async (req, res) => {
    try {
        const templates = await prisma.template.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' }
        });
        res.json(success(templates));
    } catch (err) {
        res.status(500).json(error('Failed to fetch top templates'));
    }
});

router.get('/stats/export', (req, res) => {
    const { type } = req.query;
    console.log(`[EXPORT] Requested export for: ${type}`);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=export_${type}.csv`);
    res.send(`id,name,email\n1,Mock User,mock@example.com`);
});

export default router;
