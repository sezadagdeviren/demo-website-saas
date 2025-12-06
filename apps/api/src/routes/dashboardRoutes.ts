import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { authenticate, restrictTo } from '../middleware/authMiddleware';

const router = Router();

/**
 * GET /api/v1/dashboard/stats
 * Get dashboard statistics (admin only)
 */
router.get('/stats', authenticate, restrictTo('ADMIN'), async (req, res) => {
    try {
        // Get total counts
        const [
            totalTenants,
            totalSites,
            totalUsers,
            activeSites,
        ] = await Promise.all([
            prisma.organization.count(),
            prisma.site.count(),
            prisma.user.count(),
            prisma.site.count({
                where: { status: 'ACTIVE' },
            }),
        ]);

        // Get template usage
        const templateUsage = await prisma.site.groupBy({
            by: ['templateId'],
            _count: {
                templateId: true,
            },
        });

        // Get templates info
        const templates = await prisma.template.findMany({
            select: {
                id: true,
                name: true,
            },
        });

        const templateUsageData = templateUsage.map((usage) => {
            const template = templates.find((t) => t.id === usage.templateId);
            return {
                name: template?.name || 'Unknown',
                value: usage._count.templateId,
            };
        });

        // Mock tenant growth data (bu veriyi gerçek analytics'ten alabilirsiniz)
        const tenantGrowth = [
            { month: 'Jan', count: Math.floor(totalTenants * 0.3) },
            { month: 'Feb', count: Math.floor(totalTenants * 0.4) },
            { month: 'Mar', count: Math.floor(totalTenants * 0.5) },
            { month: 'Apr', count: Math.floor(totalTenants * 0.6) },
            { month: 'May', count: Math.floor(totalTenants * 0.7) },
            { month: 'Jun', count: Math.floor(totalTenants * 0.8) },
            { month: 'Jul', count: Math.floor(totalTenants * 0.85) },
            { month: 'Aug', count: Math.floor(totalTenants * 0.9) },
            { month: 'Sep', count: totalTenants },
        ];

        res.json({
            status: 'success',
            data: {
                stats: [
                    {
                        name: 'Total Tenants',
                        value: totalTenants.toString(),
                        change: '+12%',
                        changeType: 'positive',
                    },
                    {
                        name: 'Active Sites',
                        value: activeSites.toString(),
                        change: '+18%',
                        changeType: 'positive',
                    },
                    {
                        name: 'Total Users',
                        value: totalUsers.toString(),
                        change: '+8%',
                        changeType: 'positive',
                    },
                    {
                        name: 'All Sites',
                        value: totalSites.toString(),
                        change: '+15%',
                        changeType: 'positive',
                    },
                ],
                tenantGrowth,
                templateUsage: templateUsageData,
            },
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({
            status: 'error',
            message: 'Dashboard istatistikleri alınamadı',
        });
    }
});

export default router;
