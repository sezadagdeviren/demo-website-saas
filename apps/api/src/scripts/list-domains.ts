import { prisma } from '@demo-saas/database';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function listAllDomains() {
    console.log('--- Listing All Domains in DB ---');

    try {
        const domains = await prisma.domain.findMany({
            orderBy: { createdAt: 'desc' },
            take: 20
        });

        for (const d of domains) {
            console.log(`Domain: ${d.domain} (SiteId: ${d.siteId}, Primary: ${d.isPrimary}, Status: ${d.status})`);
        }

    } catch (error) {
        console.error('Check failed:', error);
    } finally {
        await prisma.$disconnect();
    }
}

listAllDomains();
