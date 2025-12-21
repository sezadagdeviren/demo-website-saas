import { prisma } from '@demo-saas/database';
import { startOfMonth, subMonths, format } from 'date-fns';

export class AdminStatsService {
    /**
     * Get platform-wide growth statistics for a specific range
     */
    static async getGrowthStats(startDate?: Date, endDate?: Date) {
        const count = 6;
        const end = endDate || new Date();

        const months = Array.from({ length: count }, (_, i) => {
            const date = subMonths(end, i);
            return {
                start: startOfMonth(date),
                name: format(date, 'MMM'),
            };
        }).reverse();

        const growthData = await Promise.all(
            months.map(async (month) => {
                const nextMonth = new Date(month.start);
                nextMonth.setMonth(nextMonth.getMonth() + 1);

                const [users, sites] = await Promise.all([
                    prisma.user.count({
                        where: {
                            createdAt: {
                                gte: month.start,
                                lt: nextMonth,
                            },
                        },
                    }),
                    prisma.site.count({
                        where: {
                            createdAt: {
                                gte: month.start,
                                lt: nextMonth,
                            },
                        },
                    }),
                ]);

                return {
                    name: month.name,
                    users,
                    sites,
                };
            })
        );

        return growthData;
    }

    /**
     * Get revenue statistics for a specific range
     */
    static async getRevenueStats(startDate?: Date, endDate?: Date) {
        const count = 6;
        const end = endDate || new Date();

        const months = Array.from({ length: count }, (_, i) => {
            const date = subMonths(end, i);
            return {
                start: startOfMonth(date),
                name: format(date, 'MMM'),
            };
        }).reverse();

        const revenueData = await Promise.all(
            months.map(async (month) => {
                const nextMonth = new Date(month.start);
                nextMonth.setMonth(nextMonth.getMonth() + 1);

                const total = await prisma.payment.aggregate({
                    where: {
                        status: 'COMPLETED',
                        paidAt: {
                            gte: month.start,
                            lt: nextMonth,
                        },
                    },
                    _sum: {
                        amount: true,
                    },
                });

                return {
                    name: month.name,
                    revenue: total._sum.amount || 0,
                };
            })
        );

        return revenueData;
    }

    /**
     * Get top templates by usage
     */
    static async getTopTemplates(limit = 5) {
        const templateUsage = await prisma.site.groupBy({
            by: ['templateId'],
            _count: {
                templateId: true,
            },
            orderBy: {
                _count: {
                    templateId: 'desc',
                },
            },
            take: limit,
        });

        const templates = await prisma.template.findMany({
            where: {
                id: { in: templateUsage.map((u) => u.templateId) },
            },
            select: {
                id: true,
                name: true,
            },
        });

        return templateUsage.map((usage) => {
            const template = templates.find((t) => t.id === usage.templateId);
            return {
                name: template?.name || 'Unknown',
                count: usage._count.templateId,
            };
        });
    }

    /**
     * Get system-wide stats overview with optional range
     */
    static async getStatsOverview(startDate?: Date, endDate?: Date) {
        const now = endDate || new Date();
        const start = startDate || new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        // Calculate previous period for growth
        const periodMs = now.getTime() - start.getTime();
        const prevStart = new Date(start.getTime() - periodMs);

        const [
            totalUsers,
            totalSites,
            totalOrgs,
            revenueTotal,
            u30,
            uPrev,
            s30,
            sPrev,
            r30,
            rPrev
        ] = await Promise.all([
            prisma.user.count(),
            prisma.site.count({ where: { status: { not: 'DELETED' } } }),
            prisma.organization.count(),
            prisma.payment.aggregate({
                where: { status: 'COMPLETED' },
                _sum: { amount: true }
            }),
            prisma.user.count({ where: { createdAt: { gte: start, lte: now } } }),
            prisma.user.count({ where: { createdAt: { gte: prevStart, lt: start } } }),
            prisma.site.count({ where: { createdAt: { gte: start, lte: now }, status: { not: 'DELETED' } } }),
            prisma.site.count({ where: { createdAt: { gte: prevStart, lt: start }, status: { not: 'DELETED' } } }),
            prisma.payment.aggregate({
                where: { status: 'COMPLETED', paidAt: { gte: start, lte: now } },
                _sum: { amount: true }
            }),
            prisma.payment.aggregate({
                where: { status: 'COMPLETED', paidAt: { gte: prevStart, lt: start } },
                _sum: { amount: true }
            }),
        ]);

        const calcGrowth = (current: number, prev: number) => {
            if (prev === 0) return current > 0 ? 100 : 0;
            return Math.round(((current - prev) / prev) * 100);
        };

        return {
            totalUsers,
            totalSites,
            totalOrganizations: totalOrgs,
            revenue: revenueTotal._sum.amount || 0,
            growth: {
                users: calcGrowth(u30, uPrev),
                sites: calcGrowth(s30, sPrev),
                revenue: calcGrowth(r30._sum.amount || 0, rPrev._sum.amount || 0)
            }
        };
    }

    /**
     * Get churn rate (cancellation vs active subscriptions in the last 30 days)
     */
    static async getChurnRate() {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const [active, cancelled] = await Promise.all([
            prisma.subscription.count({
                where: { status: 'ACTIVE' }
            }),
            prisma.subscription.count({
                where: {
                    status: 'CANCELED',
                    updatedAt: { gte: thirtyDaysAgo }
                }
            })
        ]);

        const total = active + cancelled;
        if (total === 0) return 0;
        return (cancelled / total) * 100;
    }

    /**
     * Get raw data for CSV export
     */
    static async getExportData(type: 'users' | 'sites' | 'payments') {
        if (type === 'users') {
            const users = await prisma.user.findMany({
                select: { email: true, name: true, role: true, createdAt: true }
            });
            let csv = 'Email,Name,Role,CreatedAt\n';
            users.forEach(u => {
                csv += `${u.email},${u.name},${u.role},${u.createdAt.toISOString()}\n`;
            });
            return csv;
        }

        if (type === 'payments') {
            const payments = await prisma.payment.findMany({
                include: { organization: true },
                orderBy: { createdAt: 'desc' }
            });
            let csv = 'ID,Amount,Currency,Status,Organization,Date\n';
            payments.forEach(p => {
                csv += `${p.id},${p.amount},${p.currency},${p.status},${p.organization.name},${p.createdAt.toISOString()}\n`;
            });
            return csv;
        }

        const sites = await prisma.site.findMany({
            include: { template: true },
            where: { status: { not: 'DELETED' } }
        });
        let csv = 'Name,Slug,Template,Status,Date\n';
        sites.forEach(s => {
            csv += `${s.name},${s.slug},${s.template.name},${s.status},${s.createdAt.toISOString()}\n`;
        });
        return csv;
    }
}
