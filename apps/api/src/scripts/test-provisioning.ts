import { prisma, initDatabases, SiteStatus } from '@demo-saas/database';
import { provisioningService } from '../services/provisioningService';
import { logger } from '../utils/logger';

async function testFlow() {
    try {
        await initDatabases();

        // Find a test user and template
        const user = await prisma.user.findFirst({
            where: { email: 'admin@example.com' }
        });

        const template = await prisma.template.findFirst({
            where: { type: 'ECOMMERCE' }
        });

        if (!user || !template) {
            console.error('Test user or template not found. Please run seed first.');
            process.exit(1);
        }

        console.log('--- Starting Provisioning Test ---');
        console.log(`User: ${user.email} (${user.id})`);
        console.log(`Template: ${template.name} (${template.id})`);

        // 1. Create a placeholder site
        const site = await prisma.site.create({
            data: {
                userId: user.id,
                templateId: template.id,
                name: 'Test Provisioning Site',
                slug: `test-prov-${Date.now()}`,
                environment: 'PRODUCTION',
                status: SiteStatus.ACTIVE
            }
        });

        console.log(`Created test site: ${site.id}`);

        // 2. Trigger Provisioning
        const domain = `musteri-${site.id.substring(0, 8)}.digitalcrossmarketing.com`;
        console.log(`Triggering scenario for domain: ${domain}`);

        const result = await provisioningService.handlePurchaseScenario({
            scenario: 'DOMAIN_AND_HOSTING',
            domain: domain,
            siteId: site.id,
            userId: user.id
        });

        console.log('Result:', JSON.stringify(result, null, 2));
        console.log('--- Provisioning Test Complete ---');

        process.exit(0);
    } catch (error: any) {
        console.error('Test failed:', error.message);
        process.exit(1);
    }
}

testFlow();
