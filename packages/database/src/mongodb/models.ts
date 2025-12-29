import mongoose, { Schema, Document, model } from 'mongoose';

// Base interface for tenant-aware documents
interface TenantAware {
  tenantId: string;
}

// Asset model for media files
export interface IAsset extends Document, TenantAware {
  name: string;
  type: 'image' | 'video' | 'document' | 'other';
  url: string;
  mimeType: string;
  size: number;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const AssetSchema = new Schema<IAsset>(
  {
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    type: { type: String, required: true, enum: ['image', 'video', 'document', 'other'] },
    url: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

// Create compound index for efficient tenant-based queries
AssetSchema.index({ tenantId: 1, type: 1 });

// Product model for e-commerce template
export interface IProduct extends Document, TenantAware {
  name: string;
  description?: string;
  price: number;
  currency: string;
  sku: string;
  inventory: number;
  categories: string[];
  images: string[];
  attributes?: Record<string, any>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    currency: { type: String, required: true, default: 'USD' },
    sku: { type: String, required: true },
    inventory: { type: Number, required: true, default: 0 },
    categories: [{ type: String }],
    images: [{ type: String }],
    attributes: { type: Schema.Types.Mixed },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ProductSchema.index({ tenantId: 1, sku: 1 }, { unique: true });
ProductSchema.index({ tenantId: 1, categories: 1 });

// Order model for e-commerce template
export interface IOrder extends Document, TenantAware {
  orderNumber: string;
  customerEmail: string;
  customerName?: string;
  items: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  totalAmount: number;
  currency: string;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'canceled';
  paymentMethod: string;
  paymentId?: string;
  shippingAddress?: {
    name: string;
    address: string;
    city: string;
    state?: string;
    country: string;
    postalCode: string;
  };
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    tenantId: { type: String, required: true, index: true },
    orderNumber: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerName: { type: String },
    items: [
      {
        productId: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, required: true },
    currency: { type: String, required: true, default: 'USD' },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'paid', 'shipped', 'delivered', 'canceled'],
      default: 'pending',
    },
    paymentMethod: { type: String, required: true },
    paymentId: { type: String },
    shippingAddress: {
      name: { type: String },
      address: { type: String },
      city: { type: String },
      state: { type: String },
      country: { type: String },
      postalCode: { type: String },
    },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

OrderSchema.index({ tenantId: 1, orderNumber: 1 }, { unique: true });
OrderSchema.index({ tenantId: 1, customerEmail: 1 });
OrderSchema.index({ tenantId: 1, status: 1 });

// Blog post model for blog template
export interface IBlogPost extends Document, TenantAware {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  author: {
    name: string;
    email?: string;
    avatar?: string;
  };
  categories: string[];
  tags: string[];
  featuredImage?: string;
  status: 'draft' | 'published' | 'archived';
  publishedAt?: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const BlogPostSchema = new Schema<IBlogPost>(
  {
    tenantId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    content: { type: String, required: true },
    excerpt: { type: String },
    author: {
      name: { type: String, required: true },
      email: { type: String },
      avatar: { type: String },
    },
    categories: [{ type: String }],
    tags: [{ type: String }],
    featuredImage: { type: String },
    status: {
      type: String,
      required: true,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },
    publishedAt: { type: Date },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

BlogPostSchema.index({ tenantId: 1, slug: 1 }, { unique: true });
BlogPostSchema.index({ tenantId: 1, status: 1 });
BlogPostSchema.index({ tenantId: 1, categories: 1 });
BlogPostSchema.index({ tenantId: 1, tags: 1 });

// Portfolio project model for portfolio template
export interface IPortfolioProject extends Document, TenantAware {
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  client?: string;
  completionDate?: Date;
  services: string[];
  technologies: string[];
  images: string[];
  featuredImage?: string;
  link?: string;
  order: number;
  isActive: boolean;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const PortfolioProjectSchema = new Schema<IPortfolioProject>(
  {
    tenantId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    description: { type: String, required: true },
    shortDescription: { type: String },
    client: { type: String },
    completionDate: { type: Date },
    services: [{ type: String }],
    technologies: [{ type: String }],
    images: [{ type: String }],
    featuredImage: { type: String },
    link: { type: String },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

PortfolioProjectSchema.index({ tenantId: 1, slug: 1 }, { unique: true });
PortfolioProjectSchema.index({ tenantId: 1, isActive: 1, order: 1 });

// Page content model for all templates
export interface IPage extends Document, TenantAware {
  title: string;
  slug: string;
  content: Record<string, any>; // JSON content structure
  template: string;
  isPublished: boolean;
  publishedAt?: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const PageSchema = new Schema<IPage>(
  {
    tenantId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    content: { type: Schema.Types.Mixed, required: true },
    template: { type: String, required: true },
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

PageSchema.index({ tenantId: 1, slug: 1 }, { unique: true });
PageSchema.index({ tenantId: 1, template: 1 });

// Export schemas for dynamic model creation
export {
  AssetSchema,
  ProductSchema,
  OrderSchema,
  BlogPostSchema,
  PortfolioProjectSchema,
  PageSchema
};

// Create and export default models (for global/shared use if needed)
export const Asset = mongoose.models.Asset || model<IAsset>('Asset', AssetSchema);
export const MongoProduct = mongoose.models.Product || model<IProduct>('Product', ProductSchema);
export const Order = mongoose.models.Order || model<IOrder>('Order', OrderSchema);
export const MongoBlogPost = mongoose.models.BlogPost || model<IBlogPost>('BlogPost', BlogPostSchema);
export const PortfolioProject = mongoose.models.PortfolioProject || model<IPortfolioProject>('PortfolioProject', PortfolioProjectSchema);
export const MongoPage = mongoose.models.Page || model<IPage>('Page', PageSchema);
