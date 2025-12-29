import mongoose from 'mongoose';
import {
    ProductSchema,
    BlogPostSchema,
    PageSchema,
    IProduct,
    IBlogPost,
    IPage
} from '@demo-saas/database';
import { logger } from '../../utils/logger';

/**
 * Service to interact with tenant-specific collections in MongoDB.
 * Implements collection-based isolation: content_<userId>_<type>
 */
export class TenantMongoService {
    private userId: string;
    private prefix: string;

    constructor(userId: string) {
        this.userId = userId;
        this.prefix = `content_${userId.replace(/-/g, '_')}`;
    }

    /**
     * Gets a tenant-specific model for a given schema and type.
     */
    private getModel<T>(name: string, schema: mongoose.Schema): mongoose.Model<T> {
        const collectionName = `${this.prefix}_${name.toLowerCase()}`;

        // Check if model already exists on default connection
        if (mongoose.models[collectionName]) {
            return mongoose.models[collectionName] as mongoose.Model<T>;
        }

        return mongoose.model<T>(collectionName, schema, collectionName);
    }

    // --- E-commerce (MongoDB as fallback or extended data) ---

    async getProducts() {
        const Product = this.getModel<IProduct>('products', ProductSchema);
        return Product.find({ tenantId: this.userId }).lean();
    }

    async createProduct(data: Partial<IProduct>) {
        const Product = this.getModel<IProduct>('products', ProductSchema);
        return Product.create({ ...data, tenantId: this.userId });
    }

    // --- CMS Content ---

    async getBlogPosts() {
        const BlogPost = this.getModel<IBlogPost>('blog_posts', BlogPostSchema);
        return BlogPost.find({ tenantId: this.userId }).sort({ createdAt: -1 }).lean();
    }

    async getPages() {
        const Page = this.getModel<IPage>('pages', PageSchema);
        return Page.find({ tenantId: this.userId }).lean();
    }

    /**
     * Helper to perform operations on a specific tenant collection
     */
    async execute<T>(type: 'products' | 'blog_posts' | 'pages', operation: (model: mongoose.Model<any>) => Promise<T>): Promise<T> {
        let schema;
        switch (type) {
            case 'products': schema = ProductSchema; break;
            case 'blog_posts': schema = BlogPostSchema; break;
            case 'pages': schema = PageSchema; break;
            default: throw new Error(`Unsupported type: ${type}`);
        }

        const model = this.getModel(type, schema);
        return operation(model);
    }
}
