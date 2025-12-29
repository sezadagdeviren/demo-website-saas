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
                    user: { select: { id: true, name: true, email: true, phone: true, companyName: true } },
                    site: {
                        include: {
                            domains: {
                                orderBy: { isPrimary: 'desc' },
                                take: 2
                            },
                            hostingPlan: true,
                            template: true,
                        },
                    },
                    subscription: { include: { plan: true } },
                    template: true,
                    hostingPlan: true,
                },
            }),
            prisma.payment.count(),
        ]);

        const formattedPayments = (payments as any[]).map((payment: any) => {
            const user = payment.user;
            const site = payment.site;
            const domains = site?.domains || [];
            const primaryDomain = domains.find((d: any) => d.isPrimary) || domains[0];

            // Extract Name and Surname
            const fullName = user?.name || '';
            const nameParts = fullName.trim().split(/\s+/);
            const firstName = nameParts[0] || '';
            const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

            // Metadata parsing with safety fallback
            let metadata: any = {};
            if (payment.metadata) {
                try {
                    metadata = typeof payment.metadata === 'string'
                        ? JSON.parse(payment.metadata)
                        : payment.metadata;
                } catch (e) {
                    console.error('Metadata parse error:', e);
                }
            }

            // Template priority: Payment.template -> Site.template
            const currentTemplate = (payment as any).template || site?.template;
            // Hosting priority: Payment.hostingPlan -> Site.hostingPlan
            const currentHosting = (payment as any).hostingPlan || site?.hostingPlan;

            const templatePrice = currentTemplate?.price || 0;
            const hostingPrice = currentHosting?.price || 0;

            const subtotal = templatePrice + hostingPrice;
            const taxRate = 0.20;
            const taxAmount = subtotal * taxRate;
            const calculatedTotal = subtotal + taxAmount;

            // Domain Info
            const domainInfo = primaryDomain ? {
                name: primaryDomain.domain,
                type: primaryDomain.domain.includes('demosaas.local') || primaryDomain.domain.includes('example.com')
                    ? 'SUBDOMAIN' : 'CUSTOM_DOMAIN',
                isNewRegistration: metadata?.isNewDomain || false,
                status: primaryDomain.status
            } : metadata?.domain ? {
                name: metadata.domain,
                type: metadata.isNewDomain ? 'CUSTOM_DOMAIN' : 'SUBDOMAIN',
                isNewRegistration: metadata.isNewDomain || false,
                status: 'PENDING'
            } : null;

            return {
                id: payment.id,
                amount: payment.amount,
                currency: payment.currency,
                status: payment.status,
                method: payment.method,
                provider: payment.provider,
                createdAt: payment.createdAt,
                invoiceNumber: payment.invoiceNumber,

                // Detailed User Info (Strictly from User relation)
                user: {
                    id: user?.id,
                    fullName: fullName,
                    firstName,
                    lastName,
                    email: user?.email,
                    phone: user?.phone,
                    company: user?.companyName
                },

                // Detailed Product Info (Strictly from DB relations)
                products: {
                    template: currentTemplate ? {
                        id: currentTemplate.id,
                        name: currentTemplate.name,
                        type: currentTemplate.type,
                        price: templatePrice
                    } : null,
                    hosting: currentHosting ? {
                        id: currentHosting.id,
                        name: currentHosting.name,
                        price: hostingPrice,
                        cpu: currentHosting.cpu,
                        ram: currentHosting.ram,
                        disk: currentHosting.disk
                    } : null,
                    domain: domainInfo
                },

                // Pricing Breakdown
                pricing: {
                    templatePrice,
                    hostingPrice,
                    subtotal,
                    taxRate: '20%',
                    taxAmount,
                    total: calculatedTotal,
                    paidAmount: payment.amount
                },

                metadata: metadata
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
