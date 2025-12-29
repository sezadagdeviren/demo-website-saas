import { prisma } from '@demo-saas/database';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function checkSites() {
    console.log('--- Checking Sites and Domains in DB ---');

    try {
        const sites = await prisma.site.findMany({
            include: {
                domains: true
            },
            orderBy: { createdAt: 'desc' },
            take: 5
        });

        for (const site of sites) {
            console.log(`Site: ${site.name} (Slug: ${site.slug})`);
            console.log(`  ID: ${site.id}`);
            console.log(`  Status: ${site.status}`);
            if (site.domains.length > 0) {
                site.domains.forEach(d => {
                    console.log(`  Domain: ${d.domain} (Primary: ${d.isPrimary}, Status: ${d.status})`);
                });
            } else {
                console.log('  No domains found.');
            }
        }

    } catch (error) {
        console.error('Check failed:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkSites();
