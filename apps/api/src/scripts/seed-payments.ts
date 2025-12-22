
import { prisma } from '@demo-saas/database';

async function main() {
    console.log('🌱 Seeding mock payments for testing...');

    try {
        // 1. Get existing users with sites
        const users = await prisma.user.findMany({
            include: {
                sites: {
                    include: {
                        template: true
                    }
                }
            },
            take: 5
        });

        if (users.length === 0) {
            console.log('❌ No users found. Cannot create payments.');
            return;
        }

        console.log(`Found ${users.length} users.`);

        // 2. Create mock payments
        for (const user of users) {
            if (!user.sites || user.sites.length === 0) continue;

            const site = user.sites[0]; // Use the first site

            console.log(`Creating payment for User: ${user.email}, Site: ${site.name}`);

            await prisma.payment.create({
                data: {
                    amount: 199.99,
                    currency: 'USD',
                    status: 'COMPLETED',
                    method: 'CREDIT_CARD',
                    provider: 'STRIPE',
                    userId: user.id,
                    siteId: site.id,
                    invoiceNumber: `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    description: `Purchase for ${site.name} (${site.template.name})`,
                    paidAt: new Date(),
                }
            });
        }

        console.log('✅ Mock payments created successfully!');

    } catch (error) {
        console.error('❌ Error seeding payments:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
