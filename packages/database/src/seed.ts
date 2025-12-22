import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { connectToMongoDB, disconnectFromMongoDB } from './mongodb/connection';
import { Asset, Product, BlogPost, PortfolioProject, Page } from './mongodb/models';

// Load environment variables from the root of the monorepo
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const prisma = new PrismaClient();

async function seedPostgres() {
  console.log('Seeding PostgreSQL database...');

  // Create admin user
  const adminPassword = await hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
      isEmailVerified: true,
    },
  });

  console.log(`Created admin user: ${admin.email}`);

  // Create demo user
  const userPassword = await hash('demo123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name: 'Demo User',
      password: userPassword,
      role: 'USER',
      isEmailVerified: true,
    },
  });

  console.log(`Created demo user: ${user.email}`);

  // Create templates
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

  // Create themes
  const lightTheme = await prisma.theme.upsert({
    where: { id: 'theme_light' },
    update: {},
    create: {
      id: 'theme_light',
      name: 'Light Theme',
      description: 'Clean and minimal light theme.',
      config: {
        colors: {
          primary: '#3b82f6',
          secondary: '#10b981',
          background: '#ffffff',
          text: '#1f2937',
        },
        fonts: {
          heading: 'Inter',
          body: 'Inter',
        },
      },
      isActive: true,
    },
  });

  const darkTheme = await prisma.theme.upsert({
    where: { id: 'theme_dark' },
    update: {},
    create: {
      id: 'theme_dark',
      name: 'Dark Theme',
      description: 'Modern dark theme with high contrast.',
      config: {
        colors: {
          primary: '#60a5fa',
          secondary: '#34d399',
          background: '#111827',
          text: '#f9fafb',
        },
        fonts: {
          heading: 'Inter',
          body: 'Inter',
        },
      },
      isActive: true,
    },
  });

  console.log('Created themes');

  // Create plans
  const freePlan = await prisma.plan.upsert({
    where: { id: 'plan_free' },
    update: {},
    create: {
      id: 'plan_free',
      name: 'Free',
      description: 'Basic features for small projects',
      price: 0,
      interval: 'MONTHLY',
      features: {
        sites: 1,
        storage: '500MB',
        bandwidth: '10GB',
        customDomain: false,
        templates: ['LANDING'],
      },
      isActive: true,
    },
  });

  const proPlan = await prisma.plan.upsert({
    where: { id: 'plan_pro' },
    update: {},
    create: {
      id: 'plan_pro',
      name: 'Pro',
      description: 'Advanced features for professionals',
      price: 29,
      interval: 'MONTHLY',
      features: {
        sites: 3,
        storage: '5GB',
        bandwidth: '50GB',
        customDomain: true,
        templates: ['LANDING', 'PORTFOLIO', 'BLOG'],
      },
      isActive: true,
    },
  });

  const businessPlan = await prisma.plan.upsert({
    where: { id: 'plan_business' },
    update: {},
    create: {
      id: 'plan_business',
      name: 'Business',
      description: 'Complete solution for businesses',
      price: 79,
      interval: 'MONTHLY',
      features: {
        sites: 10,
        storage: '20GB',
        bandwidth: '200GB',
        customDomain: true,
        templates: ['LANDING', 'PORTFOLIO', 'BLOG', 'ECOMMERCE'],
      },
      isActive: true,
    },
  });

  console.log('Created plans');

  // Create demo organization
  const demoOrg = await prisma.organization.upsert({
    where: { slug: 'demo-organization' },
    update: {},
    create: {
      name: 'Demo Organization',
      slug: 'demo-organization',
      schemaName: 'demo_org',
      organizationUsers: {
        create: {
          userId: user.id,
          role: 'OWNER',
        },
      },
      subscriptions: {
        create: {
          planId: proPlan.id,
          status: 'ACTIVE',
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        },
      },
      tenantSettings: {
        create: {
          status: 'ACTIVE',
          onboardingCompleted: true,
        },
      },
      usageQuotas: {
        createMany: {
          data: [
            {
              quotaType: 'API_CALLS',
              limit: 10000,
              used: 0,
            },
            {
              quotaType: 'STORAGE',
              limit: 5 * 1024 * 1024 * 1024, // 5GB in bytes
              used: 0,
            },
            {
              quotaType: 'BANDWIDTH',
              limit: 50 * 1024 * 1024 * 1024, // 50GB in bytes
              used: 0,
            },
          ],
        },
      },
      featureFlags: {
        createMany: {
          data: [
            {
              name: 'custom_domain',
              isEnabled: true,
            },
            {
              name: 'analytics',
              isEnabled: true,
            },
            {
              name: 'ai_content',
              isEnabled: false,
            },
          ],
        },
      },
    },
  });

  console.log(`Created demo organization: ${demoOrg.name}`);

  // Create demo sites
  const portfolioSite = await prisma.site.upsert({
    where: {
      organizationId_slug_environment: {
        organizationId: demoOrg.id,
        slug: 'my-portfolio',
        environment: 'DEMO'
      }
    },
    update: {},
    create: {
      organization: { connect: { id: demoOrg.id } },
      template: { connect: { id: portfolioTemplate.id } },
      name: 'My Portfolio',
      slug: 'my-portfolio',
      environment: 'DEMO',
      configuration: {
        create: {
          theme: { connect: { id: lightTheme.id } },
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
      organizationId_slug_environment: {
        organizationId: demoOrg.id,
        slug: 'my-blog',
        environment: 'DEMO'
      }
    },
    update: {},
    create: {
      organization: { connect: { id: demoOrg.id } },
      template: { connect: { id: blogTemplate.id } },
      name: 'My Blog',
      slug: 'my-blog',
      environment: 'DEMO',
      configuration: {
        create: {
          theme: { connect: { id: darkTheme.id } },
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

  // Create global settings
  await prisma.globalSetting.upsert({
    where: { id: 'default_settings' },
    update: {},
    create: {
      id: 'default_settings',
      platformName: 'DemoSaaS Platform',
      supportEmail: 'support@demosaas.com',
      maintenanceMode: false,
      contactSettings: {
        address: 'Istanbul, Turkey',
        phone: '+90 212 000 00 00',
        socialLinks: {
          twitter: 'https://twitter.com/demosaas',
          linkedin: 'https://linkedin.com/company/demosaas'
        }
      }
    }
  });

  console.log('Created global settings');
}

async function seedMongoDB() {
  console.log('Seeding MongoDB database...');

  // Connect to MongoDB
  await connectToMongoDB();

  const demoTenantId = 'demo-organization';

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
      metadata: {
        width: 1920,
        height: 1080,
        alt: 'Hero image',
      },
    },
    {
      tenantId: demoTenantId,
      name: 'profile.jpg',
      type: 'image',
      url: 'https://example.com/assets/profile.jpg',
      mimeType: 'image/jpeg',
      size: 512000,
      metadata: {
        width: 500,
        height: 500,
        alt: 'Profile photo',
      },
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
      attributes: {
        color: ['Black', 'White', 'Blue'],
        size: ['S', 'M', 'L', 'XL'],
        material: 'Cotton',
      },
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
      attributes: {
        color: ['Black', 'Silver'],
        connectivity: 'Bluetooth 5.0',
        batteryLife: '20 hours',
      },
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
      author: {
        name: 'John Doe',
        email: 'john@example.com',
        avatar: 'https://example.com/assets/john.jpg',
      },
      categories: ['Tutorials', 'Getting Started'],
      tags: ['beginner', 'tutorial', 'guide'],
      featuredImage: 'https://example.com/assets/getting-started.jpg',
      status: 'published',
      publishedAt: new Date(),
    },
    {
      tenantId: demoTenantId,
      title: 'Advanced Features Explained',
      slug: 'advanced-features',
      content: '<p>Once you\'re familiar with the basics, it\'s time to explore our advanced features...</p>',
      excerpt: 'Dive deep into advanced platform features',
      author: {
        name: 'Jane Smith',
        email: 'jane@example.com',
        avatar: 'https://example.com/assets/jane.jpg',
      },
      categories: ['Tutorials', 'Advanced'],
      tags: ['advanced', 'features', 'tips'],
      featuredImage: 'https://example.com/assets/advanced-features.jpg',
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
      images: [
        'https://example.com/assets/portfolio/ecommerce1.jpg',
        'https://example.com/assets/portfolio/ecommerce2.jpg',
      ],
      featuredImage: 'https://example.com/assets/portfolio/ecommerce-featured.jpg',
      link: 'https://example-client.com',
      order: 1,
      isActive: true,
    },
    {
      tenantId: demoTenantId,
      title: 'Mobile Banking App',
      slug: 'mobile-banking-app',
      description: '<p>Designed and developed a secure mobile banking application with biometric authentication.</p>',
      shortDescription: 'Secure mobile banking app with modern UX',
      client: 'Global Bank Ltd.',
      completionDate: new Date('2023-09-30'),
      services: ['Mobile App Design', 'iOS Development', 'Android Development'],
      technologies: ['React Native', 'TypeScript', 'Redux', 'Firebase'],
      images: [
        'https://example.com/assets/portfolio/banking1.jpg',
        'https://example.com/assets/portfolio/banking2.jpg',
      ],
      featuredImage: 'https://example.com/assets/portfolio/banking-featured.jpg',
      link: 'https://banking-app-example.com',
      order: 2,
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
          {
            type: 'hero',
            heading: 'About Our Company',
            subheading: 'Learn more about who we are and what we do',
            backgroundImage: 'https://example.com/assets/about-hero.jpg',
          },
          {
            type: 'text',
            content: '<p>We are a passionate team of designers and developers...</p>',
          },
          {
            type: 'team',
            heading: 'Our Team',
            members: [
              {
                name: 'John Doe',
                position: 'CEO',
                image: 'https://example.com/assets/team/john.jpg',
              },
              {
                name: 'Jane Smith',
                position: 'CTO',
                image: 'https://example.com/assets/team/jane.jpg',
              },
            ],
          },
        ],
      },
      template: 'default',
      isPublished: true,
      publishedAt: new Date(),
    },
    {
      tenantId: demoTenantId,
      title: 'Contact Us',
      slug: 'contact',
      content: {
        sections: [
          {
            type: 'hero',
            heading: 'Get in Touch',
            subheading: 'We\'d love to hear from you',
            backgroundImage: 'https://example.com/assets/contact-hero.jpg',
          },
          {
            type: 'contact_form',
            heading: 'Send us a message',
            fields: ['name', 'email', 'subject', 'message'],
          },
          {
            type: 'map',
            location: {
              lat: 40.7128,
              lng: -74.0060,
              address: '123 Example St, New York, NY 10001',
            },
          },
        ],
      },
      template: 'default',
      isPublished: true,
      publishedAt: new Date(),
    },
  ]);

  console.log(`Created ${pages.length} pages`);
}

async function main() {
  try {
    await seedPostgres();
    await seedMongoDB();

    console.log('Database seeding completed successfully');
  } catch (error) {
    console.error('Error seeding database:', JSON.stringify(error, null, 2));
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    await disconnectFromMongoDB();
  }
}

main();
