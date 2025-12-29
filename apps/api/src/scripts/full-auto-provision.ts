import { prisma, HostingProvider, SiteStatus } from '@demo-saas/database';
import { ProvisioningService } from '../services/provisioningService';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function main() {
    const args = process.argv.slice(2);
    const domain = args[0] || 'auto-test.digitalcrossmarketing.com';
    const templateType = args[1] || 'landing';

    console.log(`🚀 Starting Full Auto Provisioning for: ${domain}`);
    console.log(`Template: ${templateType}`);

    try {
        // 1. Find or create test user
        let user = await prisma.user.findFirst({ where: { email: 'admin@demo.com' } });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    email: 'admin@demo.com',
                    name: 'Admin User',
                    password: 'hashed_password'
                }
            });
        }

        // 2. Find template
        const template = await prisma.template.findFirst({
            where: { type: templateType.toUpperCase() as any }
        });
        if (!template) throw new Error(`Template ${templateType} not found in DB`);

        // 3. Create Site record
        const slug = domain.split('.')[0];
        const site = await prisma.site.create({
            data: {
                name: `Site ${slug}`,
                slug: slug,
                userId: user.id,
                templateId: template.id,
                status: SiteStatus.ACTIVE,
                hostingProvider: HostingProvider.PLATFORM
            }
        });

        console.log(`✅ Site record created: ${site.id}`);

        // 4. Run Provisioning (Now fully automated with Cloudflare Tunnel!)
        const provisioningService = new ProvisioningService();
        await provisioningService.handlePurchaseScenario({
            scenario: 'DOMAIN_AND_HOSTING',
            domain: domain,
            siteId: site.id,
            userId: user.id
        });

        console.log('\n✨ ALL DONE! ✨');
        console.log(`Domain: https://${domain}`);
        console.log('Cloudflare DNS, Tunnel, DB and Docker are all configured.');

    } catch (error: any) {
        console.error('\n❌ Provisioning Failed:', error.message);
        process.exit(1);
    }
}

main().catch(console.error);
