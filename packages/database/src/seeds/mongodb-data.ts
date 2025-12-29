import { connectToMongoDB, disconnectFromMongoDB } from '../mongodb/connection';
import { Asset, MongoProduct as Product, MongoBlogPost as BlogPost, PortfolioProject, MongoPage as Page } from '../mongodb/models';

export async function seedMongoDBData() {
    console.log('Seeding MongoDB database...');

    await connectToMongoDB();

    const demoTenantId = 'demo-user-id';

    // Create assets
    await Asset.deleteMany({ tenantId: demoTenantId });
    const assets = await Asset.insertMany([
        {
            tenantId: demoTenantId,
            name: 'hero-image.jpg',
            type: 'image',
            url: 'https://example.com/assets/hero-image.jpg',
            mimeType: 'image/jpeg',
            size: 1024000,
            metadata: { width: 1920, height: 1080, alt: 'Hero image' },
        },
        {
            tenantId: demoTenantId,
            name: 'profile.jpg',
            type: 'image',
            url: 'https://example.com/assets/profile.jpg',
            mimeType: 'image/jpeg',
            size: 512000,
            metadata: { width: 500, height: 500, alt: 'Profile photo' },
        },
    ]);

    console.log(`Created ${assets.length} assets`);

    // Create products
    await Product.deleteMany({ tenantId: demoTenantId });
    const products = await Product.insertMany([
        {
            tenantId: demoTenantId,
            name: 'Premium T-shirt',
            description: 'High-quality cotton t-shirt with custom design.',
            price: 29.99,
            currency: 'USD',
            sku: 'TSH001',
            inventory: 100,
            categories: ['Clothing', 'T-shirts'],
            images: ['https://example.com/assets/tshirt1.jpg', 'https://example.com/assets/tshirt2.jpg'],
            attributes: { color: ['Black', 'White', 'Blue'], size: ['S', 'M', 'L', 'XL'], material: 'Cotton' },
            isActive: true,
        },
        {
            tenantId: demoTenantId,
            name: 'Wireless Headphones',
            description: 'Noise-cancelling wireless headphones with 20-hour battery life.',
            price: 149.99,
            currency: 'USD',
            sku: 'HDPH001',
            inventory: 50,
            categories: ['Electronics', 'Audio'],
            images: ['https://example.com/assets/headphones1.jpg', 'https://example.com/assets/headphones2.jpg'],
            attributes: { color: ['Black', 'Silver'], connectivity: 'Bluetooth 5.0', batteryLife: '20 hours' },
            isActive: true,
        },
    ]);

    console.log(`Created ${products.length} products`);

    // Create blog posts
    await BlogPost.deleteMany({ tenantId: demoTenantId });
    const blogPosts = await BlogPost.insertMany([
        {
            tenantId: demoTenantId,
            title: 'Getting Started with Our Platform',
            slug: 'getting-started',
            content: '<p>Welcome to our platform! In this post, we\'ll guide you through the basics of getting started...</p>',
            excerpt: 'A beginner\'s guide to our platform',
            author: { name: 'John Doe', email: 'john@example.com', avatar: 'https://example.com/assets/john.jpg' },
            categories: ['Tutorials', 'Getting Started'],
            tags: ['beginner', 'tutorial', 'guide'],
            featuredImage: 'https://example.com/assets/getting-started.jpg',
            status: 'published',
            publishedAt: new Date(),
        },
    ]);

    console.log(`Created ${blogPosts.length} blog posts`);

    // Create portfolio projects
    await PortfolioProject.deleteMany({ tenantId: demoTenantId });
    const portfolioProjects = await PortfolioProject.insertMany([
        {
            tenantId: demoTenantId,
            title: 'E-commerce Website Redesign',
            slug: 'ecommerce-redesign',
            description: '<p>Complete redesign of an e-commerce platform, improving conversion rates by 25%.</p>',
            shortDescription: 'E-commerce platform redesign with improved conversions',
            client: 'Fashion Retailer Inc.',
            completionDate: new Date('2023-06-15'),
            services: ['UX Design', 'UI Design', 'Frontend Development'],
            technologies: ['React', 'Next.js', 'Tailwind CSS', 'Stripe'],
            images: ['https://example.com/assets/portfolio/ecommerce1.jpg'],
            featuredImage: 'https://example.com/assets/portfolio/ecommerce-featured.jpg',
            link: 'https://example-client.com',
            order: 1,
            isActive: true,
        },
    ]);

    console.log(`Created ${portfolioProjects.length} portfolio projects`);

    // Create pages
    await Page.deleteMany({ tenantId: demoTenantId });
    const pages = await Page.insertMany([
        {
            tenantId: demoTenantId,
            title: 'About Us',
            slug: 'about',
            content: {
                sections: [
                    { type: 'hero', heading: 'About Our Company', subheading: 'Learn more' },
                    { type: 'text', content: '<p>We are a passionate team...</p>' },
                ],
            },
            template: 'default',
            isPublished: true,
            publishedAt: new Date(),
        },
    ]);

    console.log(`Created ${pages.length} pages`);
}
