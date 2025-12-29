import { PrismaClient } from '@prisma/client';

export async function seedGlobalSettings(prisma: PrismaClient) {
    await prisma.globalSetting.upsert({
        where: { id: 'default_settings' },
        update: {},
        create: {
            id: 'default_settings',
            platformName: 'DemoSaaS Platform',
            supportEmail: 'support@demosaas.com',
            maintenanceMode: false,
            contactSettings: {
                address: 'Istanbul, Turkey',
                phone: '+90 212 000 00 00',
                socialLinks: {
                    twitter: 'https://twitter.com/demosaas',
                    linkedin: 'https://linkedin.com/company/demosaas'
                }
            }
        }
    });

    console.log('Created global settings');
}
