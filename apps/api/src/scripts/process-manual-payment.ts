
import { prisma } from '@demo-saas/database';

async function main() {
    console.log('🔄 Checking/Updating payment for the latest site...');

    try {
        const latestSite = await prisma.site.findFirst({
            orderBy: { createdAt: 'desc' },
            include: { organization: true }
        });

        if (!latestSite) {
            console.log('❌ No sites found.');
            return;
        }

        console.log(`Found Latest Site: ${latestSite.name} (${latestSite.id})`);

        const existingPayment = await prisma.payment.findFirst({
            where: { siteId: latestSite.id }
        });

        if (existingPayment) {
            console.log(`Found existing payment (${existingPayment.status}). Updating to COMPLETED...`);
            const updated = await prisma.payment.update({
                where: { id: existingPayment.id },
                data: {
                    status: 'COMPLETED',
                    provider: 'PAYTR_SIMULATION_UPDATED',
                    paidAt: new Date()
                }
            });
            console.log(`✅ Payment Updated! ID: ${updated.id}`);
        } else {
            console.log('Creating new payment...');
            const payment = await prisma.payment.create({
                data: {
                    amount: 1500,
                    currency: 'TL',
                    status: 'COMPLETED',
                    method: 'CREDIT_CARD',
                    provider: 'PAYTR_SIMULATION',
                    organizationId: latestSite.organizationId,
                    siteId: latestSite.id,
                    invoiceNumber: `INV-${Date.now()}`,
                    description: `Premium Plan Purchase (Simulated)`,
                    paidAt: new Date(),
                }
            });
            console.log(`✅ Payment Created! ID: ${payment.id}`);
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
