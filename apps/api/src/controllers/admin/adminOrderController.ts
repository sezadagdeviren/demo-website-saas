import { Request, Response } from 'express';
import { prisma } from '@demo-saas/database';

export const getOrders = async (req: Request, res: Response) => {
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
                                    user: { select: { id: true, name: true, email: true } },
                                },
                            },
                        },
                    },
                    site: {
                        include: {
                            domains: { where: { isPrimary: true } },
                            hostingConfig: true,
                            template: { select: { name: true, type: true } },
                        },
                    },
                    subscription: { include: { plan: true } },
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
                user: user ? { name: user.name, email: user.email, id: user.id } : null,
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
                pagination: { page, limit, totalCount, totalPages: Math.ceil(totalCount / limit) }
            },
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch orders' });
    }
};
