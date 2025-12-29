import { ProvisioningService } from '../services/provisioningService';
import { prisma } from '@demo-saas/database';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function provisionTestSite() {
    const subdomain = 'demo-site';
    const mainDomain = process.env.MAIN_DOMAIN || 'digitalcrossmarketing.com';
    const fullDomain = `${subdomain}.${mainDomain}`;

    console.log(`--- Provisioning Landing Page for: ${fullDomain} ---`);

    try {
        // 1. Get or create a test user
        let user = await prisma.user.findUnique({ where: { email: 'admin@digitalcrossmarketing.com' } });
        if (!user) {
            console.log('Creating test user...');
            user = await prisma.user.create({
                data: {
                    email: 'admin@digitalcrossmarketing.com',
                    name: 'Admin',
                    password: 'hashed_password_here', // Real apps should hash
                    role: 'ADMIN'
                }
            });
        }

        // 2. Identify the Landing template
        const template = await prisma.template.findFirst({
            where: { type: 'LANDING', isActive: true }
        });

        if (!template) {
            throw new Error('Landing template not found in DB');
        }

        // 3. Create Site record
        console.log('Creating site record...');
        const site = await prisma.site.create({
            data: {
                name: 'Demo Landing Page',
                slug: subdomain,
                userId: user.id,
                templateId: template.id,
                status: 'ACTIVE',
                hostingProvider: 'PLATFORM'
            }
        });

        // 4. Start provisioning
        const provisioningService = new ProvisioningService();
        console.log(`Triggering handlePurchaseScenario for site ${site.id}...`);

        await provisioningService.handlePurchaseScenario({
            scenario: 'DOMAIN_AND_HOSTING',
            domain: fullDomain,
            siteId: site.id,
            userId: user.id
        });

        console.log(`\n✅ Success! Landing page provisioned for ${fullDomain}.`);
        console.log(`URL: https://${fullDomain}`);

    } catch (error: any) {
        console.error('\n❌ Provisioning Failed:', error.message);
    }
}

provisionTestSite();
