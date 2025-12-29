import { prisma } from '@demo-saas/database';
import { logger } from '../../utils/logger';
import { AppError } from '../../middleware/errorHandler';

/**
 * Service to interact with tenant-specific schemas in PostgreSQL.
 * Handles dynamic schema switching and ensures data isolation.
 */
export class TenantDataService {
    private schemaName: string;
    private userId: string;

    constructor(userId: string) {
        this.userId = userId;
        this.schemaName = `tenant_user_${userId.replace(/-/g, '_')}`;
    }

    /**
     * Executes a raw query with the tenant's search_path set.
     * This ensures that any queries without explicit schema prefixes
     * will target the client's specific schema.
     */
    private async executeScoped<T>(operation: (tx: any) => Promise<T>): Promise<T> {
        try {
            return await prisma.$transaction(async (tx) => {
                await tx.$executeRawUnsafe(`SET LOCAL search_path TO ${this.schemaName}, public`);
                return await operation(tx);
            }, {
                isolationLevel: 'ReadCommitted',
            });
        } catch (error) {
            logger.error(`Database operation failed for tenant ${this.userId}:`, error as any);
            throw new AppError('Database operation failed', 500);
        }
    }

    // --- E-commerce Operations ---

    async getProducts() {
        return this.executeScoped(async (tx) => {
            return tx.$queryRawUnsafe(`SELECT * FROM products WHERE user_id = $1::uuid`, this.userId);
        });
    }

    async getProductBySku(sku: string) {
        return this.executeScoped(async (tx) => {
            const products = await tx.$queryRawUnsafe(`SELECT * FROM products WHERE sku = $1 AND user_id = $2::uuid`, sku, this.userId);
            return products[0] || null;
        });
    }

    // --- Blog Operations ---

    async getBlogPosts() {
        return this.executeScoped(async (tx) => {
            return tx.$queryRawUnsafe(`SELECT * FROM blog_posts WHERE user_id = $1::uuid ORDER BY created_at DESC`, this.userId);
        });
    }

    // --- Page Operations ---

    async getPages() {
        return this.executeScoped(async (tx) => {
            return tx.$queryRawUnsafe(`SELECT * FROM pages WHERE user_id = $1::uuid`, this.userId);
        });
    }

    /**
     * Universal helper for raw inserts to tenant tables
     */
    async insert(table: string, data: Record<string, any>) {
        const keys = Object.keys(data);
        const values = Object.values(data);
        const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
        const columns = keys.join(', ');

        return this.executeScoped(async (tx) => {
            return tx.$executeRawUnsafe(
                `INSERT INTO ${table} (${columns}) VALUES (${placeholders})`,
                ...values
            );
        });
    }
}
