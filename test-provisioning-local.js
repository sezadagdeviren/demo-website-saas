const { provisioningService } = require('./apps/api/dist/services/provisioningService');
const { prisma } = require('@demo-saas/database');

async function test() {
    console.log('--- Site Provisioning Test ---');
    try {
        const user = await prisma.user.findFirst();
        const site = await prisma.site.findFirst();

        if (!user || !site) {
            console.error('ERROR: No user or site found in DB');
            process.exit(1);
        }

        console.log(`Target Site: ${site.id} (${site.slug})`);
        console.log(`Target User: ${user.email}`);

        const testDomain = 'test-automation-' + Date.now() + '.com';
        console.log('Mocking purchase for domain:', testDomain);

        await provisioningService.handlePurchaseScenario({
            scenario: 'DOMAIN_AND_HOSTING',
            domain: testDomain,
            siteId: site.id,
            userId: user.id,
            hostingPlanId: site.hostingPlanId
        });

        console.log('SUCCESS: Provisioning sequence completed.');
    } catch (err) {
        console.error('FAILURE:', err);
    } finally {
        process.exit();
    }
}

test();
