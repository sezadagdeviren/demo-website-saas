
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('🎨 Seeding tenant designs via JS...');

    const siteV7 = await prisma.site.findFirst({ where: { slug: 'dockershopv7' } });
    if (siteV7) {
        await prisma.siteConfiguration.upsert({
            where: { siteId: siteV7.id },
            create: {
                siteId: siteV7.id,
                brandSettings: {
                    primaryColor: '#2563eb',
                    backgroundColor: '#f1f5f9',
                    description: 'Profesyonel Mavisi ile Kurumsal Çözümler (V7).'
                }
            },
            update: {
                brandSettings: {
                    primaryColor: '#2563eb',
                    backgroundColor: '#f1f5f9',
                    description: 'Profesyonel Mavisi ile Kurumsal Çözümler (V7).'
                }
            }
        });
        console.log('✅ V7 updated');
    }

    const siteV8 = await prisma.site.findFirst({ where: { slug: 'dockershopv8' } });
    if (siteV8) {
        await prisma.siteConfiguration.upsert({
            where: { siteId: siteV8.id },
            create: {
                siteId: siteV8.id,
                brandSettings: {
                    primaryColor: '#f59e0b',
                    backgroundColor: '#fffbeb',
                    description: 'Gün Batımı Sıcaklığında E-Ticaret Deneyimi (V8).'
                }
            },
            update: {
                brandSettings: {
                    primaryColor: '#f59e0b',
                    backgroundColor: '#fffbeb',
                    description: 'Gün Batımı Sıcaklığında E-Ticaret Deneyimi (V8).'
                }
            }
        });
        console.log('✅ V8 updated');
    }
}

main().finally(() => prisma.$disconnect());
