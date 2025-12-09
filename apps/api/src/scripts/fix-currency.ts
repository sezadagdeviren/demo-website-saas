
import { prisma } from '@demo-saas/database';

async function main() {
    console.log('🔄 Fixing currency codes (TL -> TRY)...');

    try {
        const updated = await prisma.payment.updateMany({
            where: { currency: 'TL' },
            data: { currency: 'TRY' }
        });

        console.log(`✅ Updated ${updated.count} payments to TRY.`);
    } catch (error) {
        console.error('❌ Error updating payments:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
