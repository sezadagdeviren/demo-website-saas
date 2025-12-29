import { PrismaClient } from '@prisma/client';

export async function seedTemplates(prisma: PrismaClient) {
    const ecommerceTemplate = await prisma.template.upsert({
        where: { id: 'template_ecommerce' },
        update: {},
        create: {
            id: 'template_ecommerce',
            name: 'E-commerce Store',
            description: 'A complete e-commerce store template with product listings, cart, and checkout.',
            type: 'ECOMMERCE',
            thumbnailUrl: 'https://example.com/thumbnails/ecommerce.jpg',
            isActive: true,
        },
    });

    const portfolioTemplate = await prisma.template.upsert({
        where: { id: 'template_portfolio' },
        update: {},
        create: {
            id: 'template_portfolio',
            name: 'Portfolio',
            description: 'Professional portfolio template to showcase your work and services.',
            type: 'PORTFOLIO',
            thumbnailUrl: 'https://example.com/thumbnails/portfolio.jpg',
            isActive: true,
        },
    });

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

    return { ecommerceTemplate, portfolioTemplate, blogTemplate, landingTemplate };
}
