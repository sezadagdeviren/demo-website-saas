import { PrismaClient } from '@prisma/client';

export async function seedSites(prisma: PrismaClient, userId: string, templateIds: Record<string, string>, themeIds: Record<string, string>) {
    const portfolioSite = await prisma.site.upsert({
        where: {
            userId_slug_environment: {
                userId,
                slug: 'my-portfolio',
                environment: 'DEMO'
            }
        },
        update: {},
        create: {
            user: { connect: { id: userId } },
            template: { connect: { id: templateIds.portfolioTemplate } },
            name: 'My Portfolio',
            slug: 'my-portfolio',
            environment: 'DEMO',
            configuration: {
                create: {
                    theme: { connect: { id: themeIds.lightTheme } },
                    config: {
                        logo: 'https://example.com/logo.png',
                        socialLinks: {
                            twitter: 'https://twitter.com/example',
                            linkedin: 'https://linkedin.com/in/example',
                        },
                    },
                },
            },
            domains: {
                create: {
                    domain: 'portfolio.example.com',
                    isPrimary: true,
                    status: 'ACTIVE',
                    dnsVerified: true,
                },
            },
        },
    });

    const blogSite = await prisma.site.upsert({
        where: {
            userId_slug_environment: {
                userId,
                slug: 'my-blog',
                environment: 'DEMO'
            }
        },
        update: {},
        create: {
            user: { connect: { id: userId } },
            template: { connect: { id: templateIds.blogTemplate } },
            name: 'My Blog',
            slug: 'my-blog',
            environment: 'DEMO',
            configuration: {
                create: {
                    theme: { connect: { id: themeIds.darkTheme } },
                    config: {
                        logo: 'https://example.com/blog-logo.png',
                        postsPerPage: 10,
                        showAuthor: true,
                    },
                },
            },
        },
    });

    console.log('Created demo sites');

    return { portfolioSite, blogSite };
}
