import { PrismaClient } from '@prisma/client';

export async function seedTemplates(prisma: PrismaClient) {
    const blogTemplate = await prisma.template.upsert({
        where: { id: 'template_blog' },
        update: {},
        create: {
            id: 'template_blog',
            name: 'Blog',
            description: 'Clean and modern blog template for content publishing.',
            type: 'BLOG',
            thumbnailUrl: 'https://example.com/thumbnails/blog.jpg',
            isActive: true,
        },
    });

    const landingTemplate = await prisma.template.upsert({
        where: { id: 'template_landing' },
        update: {},
        create: {
            id: 'template_landing',
            name: 'Landing Page',
            description: 'High-converting landing page template for marketing campaigns.',
            type: 'LANDING',
            thumbnailUrl: 'https://example.com/thumbnails/landing.jpg',
            isActive: true,
        },
    });

    console.log('Created templates');

    return { blogTemplate, landingTemplate };
}
