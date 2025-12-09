
import { prisma } from '@demo-saas/database';

async function main() {
    console.log('🔍 Simulating Admin API Order Query...');

    const payments = await prisma.payment.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
            organization: {
                include: {
                    organizationUsers: {
                        where: { role: 'OWNER' },
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                    },
                },
            },
            site: {
                include: {
                    domains: {
                        where: { isPrimary: true },
                    },
                    hostingConfig: true,
                    template: {
                        select: {
                            name: true,
                            type: true,
                        },
                    },
                },
            },
            subscription: {
                include: {
                    plan: true,
                },
            },
        },
    });

    const formatted = payments.map(payment => {
        const user = payment.organization.organizationUsers[0]?.user;
        return {
            id: payment.id,
            amount: payment.amount,
            status: payment.status,
            userEmail: user?.email, // Check if this is populated
            siteName: payment.site?.name,
            template: payment.site?.template.name,
        };
    });

    console.log(JSON.stringify(formatted, null, 2));
}

main().then(() => prisma.$disconnect());
