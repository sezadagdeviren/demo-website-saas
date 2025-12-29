import { prisma, SiteStatus, TemplateType, Environment } from '@demo-saas/database';
import { provisioningService } from '../services/provisioningService';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function fullCycleTest() {
    console.log('--- Starting Full Cycle Provisioning Test ---');

    try {
        // 1. Ensure User
        const email = 'landing-tester@example.com';
        let user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    email,
                    password: 'Password123!',
                    name: 'Landing Tester',
                    role: 'USER'
                }
            });
            console.log('Created user:', user.email);
        }

        // 2. Select Template
        const template = await prisma.template.findFirst({
            where: { type: 'LANDING' }
        });
        if (!template) throw new Error('LANDING template not found in DB');

        // 3. Create Site Record
        const domain = 'landingpagedeneme.com';
        const slug = 'landing-test-' + Date.now();
        const site = await prisma.site.create({
            data: {
                userId: user.id,
                templateId: template.id,
                name: 'Landing Page Deneme',
                slug: slug,
                environment: 'PRODUCTION',
                status: SiteStatus.ACTIVE // Set to ACTIVE as a placeholder before provisioning
            }
        });
        console.log('Created site record:', site.id);

        // 4. Trigger Provisioning Flow
        console.log(`Triggering DOMAIN_AND_HOSTING for ${domain}...`);
        const result = await provisioningService.handlePurchaseScenario({
            scenario: 'DOMAIN_AND_HOSTING',
            domain: domain,
            siteId: site.id,
            userId: user.id,
            hostingPlanId: 'test_hosting_plan'
        });

        console.log('Provisioning Result:', JSON.stringify(result, null, 2));

        // 5. Verification
        console.log('\n--- Final Verification ---');

        // Check DB
        const updatedSite = await prisma.site.findUnique({ where: { id: site.id } });
        const domainRecord = await prisma.domain.findUnique({ where: { domain } });

        console.log('Site Status in DB:', updatedSite?.status);
        console.log('Domain Status in DB:', domainRecord?.status);
        console.log('Hosting Provider:', updatedSite?.hostingProvider);

    } catch (error) {
        console.error('Test Failed:', error);
    } finally {
        console.log('--- Test Complete ---');
        await prisma.$disconnect();
    }
}

fullCycleTest();
