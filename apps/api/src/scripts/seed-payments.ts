import { prisma, PaymentStatus, PaymentMethod } from '@demo-saas/database';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function seedPayments() {
    console.log('--- Seeding Payments for Admin Dashboard ---');

    try {
        const user = await prisma.user.findFirst();
        if (!user) {
            console.error('No user found to associate payments with.');
            return;
        }

        const sites = await prisma.site.findMany({
            where: { userId: user.id },
            include: { template: true }
        });

        if (sites.length === 0) {
            console.error('No sites found for the user.');
            return;
        }

        const hostingPlans = await prisma.hostingPlan.findMany();
        if (hostingPlans.length === 0) {
            console.error('No hosting plans found.');
            return;
        }

        const paymentsData = sites.map((site, index) => ({
            userId: user.id,
            siteId: site.id,
            amount: (site.template?.price || 0) + (hostingPlans[0].price || 0),
            currency: 'TRY',
            status: PaymentStatus.COMPLETED,
            method: PaymentMethod.CREDIT_CARD,
            provider: 'PAYTR',
            invoiceNumber: `INV-2025-${1000 + index}`,
            templateId: site.templateId,
            hostingPlanId: hostingPlans[0].id,
            metadata: {
                domain: site.slug + '.digitalcrossmarketing.com',
                isNewDomain: false
            }
        }));

        console.log(`Clearing existing payments...`);
        await prisma.payment.deleteMany({});

        console.log(`Creating ${paymentsData.length} payments...`);
        for (const data of paymentsData) {
            // Note: Relation fields 'template' and 'hostingPlan' are not in Prisma schema for Payment?
            // Wait, let me check the schema for Payment model.
            await prisma.payment.create({
                data: {
                    userId: data.userId,
                    siteId: data.siteId,
                    amount: data.amount,
                    currency: data.currency,
                    status: data.status,
                    method: PaymentMethod.CREDIT_CARD,
                    provider: data.provider,
                    invoiceNumber: data.invoiceNumber,
                    templateId: data.templateId,
                    hostingPlanId: data.hostingPlanId,
                    metadata: data.metadata as any
                }
            });
        }

        console.log('Payments seeded successfully.');

    } catch (error) {
        console.error('Seeding failed:', error);
    } finally {
        await prisma.$disconnect();
    }
}

seedPayments();
