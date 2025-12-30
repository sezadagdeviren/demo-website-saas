import { PrismaClient } from '@prisma/client';

export async function seedSites(prisma: PrismaClient, userId: string, templateIds: Record<string, string>, themeIds: Record<string, string>) {
    const demoSite = await prisma.site.upsert({
        where: {
            userId_slug_environment: {
                userId,
                slug: 'demo-blog',
                environment: 'DEMO'
            }
        },
        update: {},
        create: {
            user: { connect: { id: userId } },
            template: { connect: { id: templateIds.blogTemplate } },
            name: 'Demo Blog',
            slug: 'demo-blog',
            environment: 'DEMO',
            configuration: {
                create: {
                    primaryColor: '#6d28d9',
                    secondaryColor: '#4f46e5',
                    fontFamily: 'Inter',
                    logoUrl: 'https://example.com/logo.png',
                    seoTitle: 'My Demo Blog',
                    seoDescription: 'A demo blog powered by DemoSaas'
                },
            },
            domains: {
                create: {
                    domain: 'demo-blog.example.com',
                    isPrimary: true,
                    status: 'ACTIVE',
                },
            },
        },
    });

    const blogSite = await prisma.site.upsert({
        where: {
            userId_slug_environment: {
                userId,
                slug: 'my-personal-blog',
                environment: 'DEMO'
            }
        },
        update: {},
        create: {
            user: { connect: { id: userId } },
            template: { connect: { id: templateIds.blogTemplate } },
            name: 'My Personal Blog',
            slug: 'my-personal-blog',
            environment: 'DEMO',
            configuration: {
                create: {
                    primaryColor: '#10b981',
                    secondaryColor: '#064e3b',
                    fontFamily: 'Outfit',
                    logoUrl: 'https://example.com/blog-logo.png',
                },
            },
        },
    });

    console.log('Created demo sites');

    return { demoSite, blogSite };
}
