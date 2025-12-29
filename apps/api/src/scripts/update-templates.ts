import { prisma, TemplateType } from '@demo-saas/database';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function updateTemplates() {
    console.log('--- Updating Templates in Database ---');

    const templates = [
        {
            id: 'template_landing',
            name: 'Landing Page',
            description: 'Dynamic Landing Page Template',
            type: TemplateType.LANDING,
            isActive: true,
            thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800'
        },
        {
            id: 'template_ecommerce',
            name: 'E-commerce Store',
            description: 'Full-featured E-commerce Platform',
            type: TemplateType.ECOMMERCE,
            isActive: true,
            thumbnailUrl: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&q=80&w=800'
        },
        {
            id: 'template_blog',
            name: 'Blog Platform',
            description: 'Modern Content Management & Blog',
            type: TemplateType.BLOG,
            isActive: true,
            thumbnailUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=800'
        },
        {
            id: 'template_portfolio',
            name: 'Creative Portfolio',
            description: 'Professional Showcase for Creatives',
            type: TemplateType.PORTFOLIO,
            isActive: true,
            thumbnailUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=800'
        }
    ];

    try {
        for (const t of templates) {
            console.log(`Upserting template: ${t.name} (${t.id})`);
            await prisma.template.upsert({
                where: { id: t.id },
                update: {
                    name: t.name,
                    description: t.description,
                    type: t.type,
                    isActive: t.isActive,
                    thumbnailUrl: t.thumbnailUrl
                },
                create: t
            });
        }
        console.log('Templates updated successfully.');
    } catch (error) {
        console.error('Failed to update templates:', error);
    } finally {
        await prisma.$disconnect();
    }
}

updateTemplates();
