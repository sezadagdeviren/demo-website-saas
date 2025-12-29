import { prisma } from '@demo-saas/database';
import { tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

export class DemoContentService {
    async loadDemoData(userId: string, templateType: string, databaseUrl?: string) {
        const log = tenantLogger(userId);
        log.info(`Loading demo data for template ${templateType} ${databaseUrl ? 'to isolated DB' : 'to schema'}`);

        try {
            if (databaseUrl) {
                // For isolated DBs, we'll use a temporary Prisma client or raw query
                // For now, let's execute against the schema in the main DB if we're in hybrid mode,
                // OR if it's a truly isolated DB, we would need a separate connection.
                // Given the current architecture, let's support schema-based first as it's the baseline.
                const schemaName = `tenant_user_${userId.replace(/-/g, '_')}`;

                // If it's an isolated DB, we should actually connect to IT.
                // Let's implement a simple way to run these queries against any DB.
                await this.loadToTarget(databaseUrl, templateType, log);
                return;
            }

            const schemaName = `tenant_user_${userId.replace(/-/g, '_')}`;
            await this.loadToTargetSchema(schemaName, templateType);

        } catch (error: any) {
            log.error(`Failed to load demo data:`, error.message);
            // Don't throw to avoid failing the whole flow
        }
    }

    private async loadToTarget(databaseUrl: string, templateType: string, log: any) {
        const { PrismaClient } = await import('@demo-saas/database');
        const targetPrisma = new PrismaClient({
            datasources: { db: { url: databaseUrl } }
        });

        try {
            await targetPrisma.$connect();
            // In isolated DBs, tables are usually in 'public' schema
            await this.loadToTargetSchema('public', templateType, targetPrisma);
        } finally {
            await targetPrisma.$disconnect();
        }
    }

    private async loadToTargetSchema(schemaName: string, templateType: string, client = prisma) {
        switch (templateType) {
            case 'e-commerce':
                await this.loadEcommerceDemoData(schemaName, client);
                break;
            case 'blog':
                await this.loadBlogDemoData(schemaName, client);
                break;
            case 'portfolio':
                await this.loadPortfolioDemoData(schemaName, client);
                break;
            case 'landing':
                await this.loadLandingDemoData(schemaName, client);
                break;
        }
    }

    private async loadEcommerceDemoData(schemaName: string, client: any = prisma) {
        const products = [
            { name: 'Premium Wireless Headphones', description: 'High-quality', price: 299.99, sku: 'WH-001', stock_quantity: 50, images: ['https://via.placeholder.com/400x300?text=Headphones'] },
            { name: 'Smart Fitness Watch', description: 'Advanced', price: 199.99, sku: 'SFW-002', stock_quantity: 30, images: ['https://via.placeholder.com/400x300?text=Smartwatch'] },
        ];

        for (const product of products) {
            await (client as any).product.create({
                data: product
            });
        }
    }

    private async loadBlogDemoData(schemaName: string, client: any = prisma) {
        const posts = [
            { title: 'Getting Started', slug: 'getting-started', excerpt: 'Learn how to...', content: 'Content here...', author_name: 'Admin', is_published: true, published_at: new Date() },
        ];

        for (const post of posts) {
            await (client as any).blogPost.create({
                data: post
            });
        }
    }

    private async loadPortfolioDemoData(schemaName: string, client: any = prisma) {
        const items = [
            { title: 'E-commerce Website', description: 'React and Node.js', image_url: 'https://via.placeholder.com/600x400?text=E-commerce', project_url: 'https://example.com', category: 'Web Development', is_featured: true },
        ];

        for (const item of items) {
            await (client as any).portfolioItem.create({
                data: item
            });
        }
    }

    private async loadLandingDemoData(schemaName: string, client: any = prisma) {
        const pages = [
            { title: 'Welcome', slug: 'home', content: '<h1>Welcome</h1>', meta_title: 'Welcome', meta_description: 'Discover us', is_published: true },
        ];

        for (const page of pages) {
            await (client as any).page.create({
                data: page
            });
        }
    }
}
