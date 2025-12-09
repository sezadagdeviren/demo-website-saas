
import { prisma } from '@demo-saas/database';

async function main() {
    console.log('🌱 Seeding mock payments for testing...');

    try {
        // 1. Get existing users and organizations
        const orgs = await prisma.organization.findMany({
            include: {
                organizationUsers: {
                    include: {
                        user: true
                    }
                },
                sites: {
                    include: {
                        template: true
                    }
                }
            },
            take: 5
        });

        if (orgs.length === 0) {
            console.log('❌ No organizations found. Cannot create payments.');
            return;
        }

        console.log(`Found ${orgs.length} organizations.`);

        // 2. Create mock payments
        for (const org of orgs) {
            if (!org.sites || org.sites.length === 0) continue;

            const site = org.sites[0]; // Use the first site

            console.log(`Creating payment for Org: ${org.name}, Site: ${site.name}`);

            await prisma.payment.create({
                data: {
                    amount: 199.99,
                    currency: 'USD',
                    status: 'COMPLETED',
                    method: 'CREDIT_CARD',
                    provider: 'STRIPE',
                    organizationId: org.id,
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
