
import { prisma } from '@demo-saas/database';

async function main() {
    console.log('🔍 Checking Payment orders...');

    try {
        const paymentCount = await prisma.payment.count();
        console.log(`✅ Total Payments Found: ${paymentCount}`);

        if (paymentCount > 0) {
            console.log('📋 Recent Payments:');
            const payments = await prisma.payment.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                include: {
                    site: true,
                    organization: {
                        include: {
                            organizationUsers: {
                                include: {
                                    user: true
                                }
                            }
                        }
                    }
                }
            });

            console.log(JSON.stringify(payments, null, 2));
        } else {
            console.log('⚠️ No payments found in the database. (Users may have registered but not purchased yet)');
        }
    } catch (error) {
        console.error('❌ Error connecting to database or querying payments:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
