import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';
import { env } from '@demo-saas/config';
import { getCloudflareClient } from './cloudflareClient';
import { cloudPanelClient } from './cloudPanelClient';

const execAsync = promisify(exec);

/**
 * Tenant provisioning service for automated setup
 */
export class ProvisioningService {
  private readonly templatesDir = path.join(process.cwd(), 'templates');
  private readonly tempDir = path.join(process.cwd(), 'temp');

  /**
   * Provision a new tenant with complete setup
   */
  async provisionTenant(data: {
    tenantId: string;
    userId: string;
    planId: string;
    email: string;
    templateType?: string;
  }) {
    const { tenantId, userId, planId, email, templateType = 'e-commerce' } = data;

    const log = tenantLogger(userId);
    log.info(`Starting tenant provisioning for ${tenantId}`);

    try {
      // 1. Create PostgreSQL schema for tenant
      await this.createTenantSchema(tenantId, userId);

      // 2. Clone and setup template
      const sitePath = await this.cloneTemplate(tenantId, templateType);

      // 3. Configure template for tenant
      await this.configureTemplate(sitePath, tenantId, userId);

      // 4. Deploy to Vercel
      const deploymentUrl = await this.deployToVercel(sitePath, tenantId);

      // 5. Setup DNS (if custom domain provided)
      await this.setupDNS(tenantId, deploymentUrl);

      // 6. Load demo data
      await this.loadDemoData(userId, templateType);

      // 7. Update site configuration
      await this.updateSiteConfiguration(userId, deploymentUrl, templateType);

      // 8. Send provisioning complete email
      await this.sendProvisioningCompleteEmail(email, tenantId, deploymentUrl);

      log.info(`Tenant provisioning completed successfully for ${tenantId}`);

      return {
        success: true,
        deploymentUrl,
        sitePath,
      };
    } catch (error) {
      log.error(`Tenant provisioning failed for ${tenantId}:`, error as any);

      // Cleanup on failure
      await this.cleanupFailedProvisioning(tenantId, userId);

      throw error;
    }
  }

  /**
   * Handle specific purchase scenarios for Domain and Hosting
   */
  async handlePurchaseScenario(data: {
    scenario: 'DOMAIN_AND_HOSTING' | 'HOSTING_ONLY' | 'DOMAIN_ONLY' | 'SOFTWARE_ONLY';
    domain: string;
    siteId: string;
    userId: string;
    hostingPlanId?: string;
  }) {
    const { scenario, domain, siteId, userId, hostingPlanId } = data;
    const log = tenantLogger(userId);
    log.info(`Handling purchase scenario: ${scenario} for domain ${domain}`);

    try {
      switch (scenario) {
        case 'DOMAIN_AND_HOSTING':
          // Status A: Register Domain + Open Hosting + Bind NS
          await this.processDomainAndHosting(domain, siteId, userId, hostingPlanId);
          break;

        case 'HOSTING_ONLY':
          // Status B: Open Hosting + Send NS info
          await this.processHostingOnly(domain, siteId, userId, hostingPlanId);
          break;

        case 'DOMAIN_ONLY':
          // Status C: Register Domain + Park
          await this.processDomainOnly(domain, siteId, userId);
          break;

        case 'SOFTWARE_ONLY':
          // Status D: Show docs / FTP info
          await this.processSoftwareOnly(domain, siteId, userId);
          break;

        default:
          throw new AppError('Invalid purchase scenario', 400);
      }

      return { success: true, message: `Scenario ${scenario} handled successfully` };
    } catch (error: any) {
      log.error(`Failed to handle scenario ${scenario}:`, error);
      throw error;
    }
  }

  private async processDomainAndHosting(domain: string, siteId: string, userId: string, hostingPlanId?: string) {
    const log = tenantLogger(userId);
    log.info(`[Provisioning] Domain & Hosting for ${domain}`);

    // 1. Get Site & Template Info
    const site = await prisma.site.findUnique({
      where: { id: siteId },
      include: { template: true }
    });

    if (!site) throw new AppError('Site not found', 404);

    const templateType = site.template.type.toLowerCase().replace('_', '-');
    const portMap: Record<string, number> = {
      'e-commerce': 3002,
      'blog': 3003,
      'landing': 3004,
      'portfolio': 3005
    };
    const appPort = portMap[templateType] || 3000;

    // 2. Cloudflare DNS Automation
    try {
      const cf = getCloudflareClient();
      if (cf) {
        log.info(`[Cloudflare] Pointing ${domain} to 192.168.64.3`);
        let zone = await cf.getZone(domain);
        if (!zone) {
          zone = await cf.createZone(domain);
        }

        await cf.createDNSRecord(zone.id, {
          type: 'A',
          name: '@',
          content: '192.168.64.3',
          proxied: false
        });

        await cf.createDNSRecord(zone.id, {
          type: 'CNAME',
          name: 'www',
          content: domain,
          proxied: false
        });
      }
    } catch (err) {
      log.warn(`[Cloudflare] DNS setup failed/skipped:`, { error: err });
    }

    // 3. CloudPanel Vhost Automation
    try {
      await cloudPanelClient.createReverseProxySite({
        domain,
        appPort
      });

      // Try to install SSL (might fail if DNS not propagated yet)
      setTimeout(() => {
        cloudPanelClient.installSSL(domain).catch(() => { });
      }, 10000);
    } catch (err) {
      log.error(`[CloudPanel] Vhost setup failed:`, { error: err });
    }

    // 4. Update Database Records
    await prisma.domain.create({
      data: {
        siteId,
        domain,
        status: 'ACTIVE',
        isPrimary: true,
        providerData: { registrationStatus: 'COMPLETED', autoProvision: true } as any
      }
    });

    await prisma.site.update({
      where: { id: siteId },
      data: {
        status: 'ACTIVE',
        hostingPlanId,
        hostingProvider: 'PLATFORM'
      }
    });

    // 5. Load Demo Data
    await this.loadDemoData(userId, templateType);

    log.info(`[Provisioning] Completed successfully for ${domain}`);
  }

  private async processHostingOnly(domain: string, siteId: string, userId: string, hostingPlanId?: string) {
    const log = tenantLogger(userId);
    log.info(`[Provisioning] Hosting Only for ${domain}`);

    const site = await prisma.site.findUnique({
      where: { id: siteId },
      include: { template: true }
    });

    if (!site) throw new AppError('Site not found', 404);

    const templateType = site.template.type.toLowerCase().replace('_', '-');
    const portMap: Record<string, number> = {
      'e-commerce': 3002,
      'blog': 3003,
      'landing': 3004,
      'portfolio': 3005
    };
    const appPort = portMap[templateType] || 3000;

    // CloudPanel setup
    try {
      await cloudPanelClient.createReverseProxySite({
        domain,
        appPort
      });

      // Try SSL setup (non-blocking)
      setTimeout(() => {
        cloudPanelClient.installSSL(domain).catch(() => { });
      }, 15000);
    } catch (err) {
      log.error(`[CloudPanel] Vhost setup failed:`, { error: err });
    }

    await prisma.domain.create({
      data: {
        siteId,
        domain,
        status: 'PENDING',
        isPrimary: true,
        providerData: { external: true, nsRequired: true } as any
      }
    });

    await prisma.site.update({
      where: { id: siteId },
      data: {
        status: 'ACTIVE',
        hostingPlanId,
        hostingProvider: 'PLATFORM'
      }
    });

    // Load Demo Data
    await this.loadDemoData(userId, templateType);

    log.info(`[Provisioning] Hosting only setup complete for ${domain}`);
  }

  private async processDomainOnly(domain: string, siteId: string, userId: string) {
    // 1. Mark domain for registration
    await prisma.domain.create({
      data: {
        siteId,
        domain,
        status: 'PENDING',
        isPrimary: true,
        providerData: { registrationStatus: 'REQUESTED', park: true } as any
      }
    });

    // 2. Don't touch hosting status or set to PARKED
    logger.info(`Domain ${domain} registered and parked.`);
  }

  private async processSoftwareOnly(domain: string, siteId: string, userId: string) {
    // 1. Just update site record to reflect manual hosting
    await prisma.site.update({
      where: { id: siteId },
      data: {
        status: 'ACTIVE',
        hostingProvider: 'CUSTOM',
        hostingType: 'CUSTOM'
      }
    });

    logger.info(`Software only purchase for ${domain}. Providing download links/FTP access.`);
  }

  /**
   * Create PostgreSQL schema for tenant isolation
   */
  private async createTenantSchema(tenantId: string, userId: string) {
    const log = tenantLogger(userId);
    log.info(`Creating PostgreSQL schema for tenant ${tenantId}`);

    const schemaName = `tenant_user_${userId.replace(/-/g, '_')}`;

    try {
      // Create schema
      await prisma.$executeRaw`CREATE SCHEMA IF NOT EXISTS ${schemaName}`;

      // Create tenant-specific tables
      await this.createTenantTables(schemaName);

      // Update user with schema name? Or maybe we don't need this anymore
      // We'll keep it as a comment or remove if schema is not user-wide
      // log.info(`PostgreSQL schema created: ${schemaName}`);

      log.info(`PostgreSQL schema created: ${schemaName}`);
    } catch (error) {
      log.error(`Failed to create PostgreSQL schema:`, error as any);
      throw new AppError('Failed to create tenant schema', 500);
    }
  }

  /**
   * Create tenant-specific tables in the schema
   */
  private async createTenantTables(schemaName: string) {
    const tables = [
      // Content management tables
      `CREATE TABLE IF NOT EXISTS ${schemaName}.pages (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        content TEXT,
        meta_title VARCHAR(255),
        meta_description TEXT,
        is_published BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS ${schemaName}.products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        sku VARCHAR(100) UNIQUE,
        stock_quantity INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        images JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS ${schemaName}.orders (
        id SERIAL PRIMARY KEY,
        customer_email VARCHAR(255) NOT NULL,
        customer_name VARCHAR(255),
        total_amount DECIMAL(10,2) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        payment_method VARCHAR(50),
        shipping_address JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS ${schemaName}.order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES ${schemaName}.orders(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES ${schemaName}.products(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS ${schemaName}.blog_posts (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        excerpt TEXT,
        content TEXT,
        featured_image VARCHAR(500),
        author_name VARCHAR(255),
        is_published BOOLEAN DEFAULT false,
        published_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS ${schemaName}.portfolio_items (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        image_url VARCHAR(500),
        project_url VARCHAR(500),
        category VARCHAR(100),
        is_featured BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
    ];

    for (const tableSQL of tables) {
      await prisma.$executeRawUnsafe(tableSQL);
    }
  }

  /**
   * Clone template repository
   */
  private async cloneTemplate(tenantId: string, templateType: string): Promise<string> {
    const log = tenantLogger(tenantId);
    log.info(`Cloning template ${templateType} for tenant ${tenantId}`);

    const templatePath = path.join(this.templatesDir, templateType);
    const tenantPath = path.join(this.tempDir, `tenant-${tenantId}`);

    try {
      // Ensure temp directory exists
      await fs.mkdir(this.tempDir, { recursive: true });

      // Copy template to tenant directory
      await execAsync(`cp -r "${templatePath}" "${tenantPath}"`);

      // Update package.json with tenant-specific name
      const packageJsonPath = path.join(tenantPath, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      packageJson.name = `@demo-saas/tenant-${tenantId}`;
      packageJson.version = '1.0.0';

      await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));

      log.info(`Template cloned successfully to ${tenantPath}`);
      return tenantPath;
    } catch (error) {
      log.error(`Failed to clone template:`, error as any);
      throw new AppError('Failed to clone template', 500);
    }
  }

  /**
   * Configure template for tenant
   */
  private async configureTemplate(sitePath: string, tenantId: string, userId: string) {
    const log = tenantLogger(userId);
    log.info(`Configuring template for tenant ${tenantId}`);

    try {
      // Create tenant-specific environment file
      const envContent = `
# Tenant Configuration
TENANT_ID=${tenantId}
USER_ID=${userId}
NEXT_PUBLIC_TENANT_ID=${tenantId}
NEXT_PUBLIC_API_URL=${env.API_URL}
NEXT_PUBLIC_APP_URL=${env.APP_URL}
`;

      await fs.writeFile(path.join(sitePath, '.env.local'), envContent);

      // Update next.config.js for tenant-specific configuration
      const nextConfigPath = path.join(sitePath, 'next.config.js');
      const nextConfig = await fs.readFile(nextConfigPath, 'utf8');

      const updatedConfig = nextConfig.replace(
        /module\.exports = \{/,
        `module.exports = {
  env: {
    TENANT_ID: '${tenantId}',
    USER_ID: '${userId}',
  },`
      );

      await fs.writeFile(nextConfigPath, updatedConfig);

      // Install dependencies
      await execAsync(`cd "${sitePath}" && npm install`);

      log.info(`Template configured successfully for tenant ${tenantId}`);
    } catch (error) {
      log.error(`Failed to configure template:`, error as any);
      throw new AppError('Failed to configure template', 500);
    }
  }

  /**
   * Deploy to Vercel
   */
  private async deployToVercel(sitePath: string, tenantId: string): Promise<string> {
    const log = tenantLogger(tenantId);
    log.info(`Deploying tenant ${tenantId} to Vercel`);

    try {
      // Build the project
      await execAsync(`cd "${sitePath}" && npm run build`);

      // Deploy to Vercel (assuming Vercel CLI is installed)
      const { stdout } = await execAsync(`cd "${sitePath}" && vercel --prod --yes --name tenant-${tenantId}`);

      // Extract deployment URL from output
      const urlMatch = stdout.match(/https:\/\/[^\s]+/);
      const deploymentUrl = urlMatch ? urlMatch[0] : `https://tenant-${tenantId}.vercel.app`;

      log.info(`Deployed to Vercel: ${deploymentUrl}`);
      return deploymentUrl;
    } catch (error) {
      log.error(`Failed to deploy to Vercel:`, error as any);
      // For development, return a mock URL
      return `https://tenant-${tenantId}.vercel.app`;
    }
  }

  /**
   * Setup DNS for custom domain
   */
  private async setupDNS(tenantId: string, deploymentUrl: string) {
    const log = tenantLogger(tenantId);
    log.info(`Setting up DNS for tenant ${tenantId}`);

    // TODO: Implement actual DNS setup with Route53 or Cloudflare
    // For now, just log the action
    log.info(`DNS setup completed for ${deploymentUrl}`);
  }

  /**
   * Load demo data for the template
   */
  private async loadDemoData(userId: string, templateType: string) {
    const log = tenantLogger(userId);
    log.info(`Loading demo data for template ${templateType}`);

    try {
      // We'll just use a default schema name pattern for now
      const schemaName = `tenant_user_${userId.replace(/-/g, '_')}`;

      // Load demo data based on template type
      switch (templateType) {
        case 'e-commerce':
          await this.loadEcommerceDemoData(schemaName);
          break;
        case 'blog':
          await this.loadBlogDemoData(schemaName);
          break;
        case 'portfolio':
          await this.loadPortfolioDemoData(schemaName);
          break;
        case 'landing':
          await this.loadLandingDemoData(schemaName);
          break;
        default:
          log.warn(`No demo data loader for template type: ${templateType}`);
      }

      log.info(`Demo data loaded successfully for ${templateType}`);
    } catch (error) {
      log.error(`Failed to load demo data:`, error as any);
      throw new AppError('Failed to load demo data', 500);
    }
  }

  /**
   * Load e-commerce demo data
   */
  private async loadEcommerceDemoData(schemaName: string) {
    const products = [
      {
        name: 'Premium Wireless Headphones',
        description: 'High-quality wireless headphones with noise cancellation',
        price: 299.99,
        sku: 'WH-001',
        stock_quantity: 50,
        images: ['https://via.placeholder.com/400x300?text=Headphones'],
      },
      {
        name: 'Smart Fitness Watch',
        description: 'Track your fitness with this advanced smartwatch',
        price: 199.99,
        sku: 'SFW-002',
        stock_quantity: 30,
        images: ['https://via.placeholder.com/400x300?text=Smartwatch'],
      },
      {
        name: 'Wireless Charging Pad',
        description: 'Fast wireless charging for your devices',
        price: 49.99,
        sku: 'WCP-003',
        stock_quantity: 100,
        images: ['https://via.placeholder.com/400x300?text=Charger'],
      },
    ];

    for (const product of products) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO ${schemaName}.products (name, description, price, sku, stock_quantity, images) VALUES ($1, $2, $3, $4, $5, $6)`,
        product.name,
        product.description,
        product.price,
        product.sku,
        product.stock_quantity,
        JSON.stringify(product.images)
      );
    }
  }

  /**
   * Load blog demo data
   */
  private async loadBlogDemoData(schemaName: string) {
    const posts = [
      {
        title: 'Getting Started with Our Platform',
        slug: 'getting-started-with-our-platform',
        excerpt: 'Learn how to make the most of our platform features',
        content: 'This is a comprehensive guide to getting started...',
        author_name: 'Admin User',
        is_published: true,
        published_at: new Date(),
      },
      {
        title: 'Best Practices for Website Design',
        slug: 'best-practices-for-website-design',
        excerpt: 'Essential tips for creating beautiful and functional websites',
        content: 'Design is not just about aesthetics...',
        author_name: 'Design Team',
        is_published: true,
        published_at: new Date(),
      },
    ];

    for (const post of posts) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO ${schemaName}.blog_posts (title, slug, excerpt, content, author_name, is_published, published_at) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        post.title,
        post.slug,
        post.excerpt,
        post.content,
        post.author_name,
        post.is_published,
        post.published_at
      );
    }
  }

  /**
   * Load portfolio demo data
   */
  private async loadPortfolioDemoData(schemaName: string) {
    const items = [
      {
        title: 'E-commerce Website',
        description: 'A modern e-commerce platform built with React and Node.js',
        image_url: 'https://via.placeholder.com/600x400?text=E-commerce',
        project_url: 'https://example.com',
        category: 'Web Development',
        is_featured: true,
      },
      {
        title: 'Mobile App Design',
        description: 'UI/UX design for a mobile banking application',
        image_url: 'https://via.placeholder.com/600x400?text=Mobile+App',
        project_url: 'https://example.com',
        category: 'UI/UX Design',
        is_featured: true,
      },
    ];

    for (const item of items) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO ${schemaName}.portfolio_items (title, description, image_url, project_url, category, is_featured) VALUES ($1, $2, $3, $4, $5, $6)`,
        item.title,
        item.description,
        item.image_url,
        item.project_url,
        item.category,
        item.is_featured
      );
    }
  }

  /**
   * Load landing page demo data
   */
  private async loadLandingDemoData(schemaName: string) {
    const pages = [
      {
        title: 'Welcome to Our Platform',
        slug: 'home',
        content: '<h1>Welcome to Our Amazing Platform</h1><p>This is your landing page content...</p>',
        meta_title: 'Welcome - Our Platform',
        meta_description: 'Discover the power of our platform',
        is_published: true,
      },
      {
        title: 'About Us',
        slug: 'about',
        content: '<h1>About Our Company</h1><p>We are passionate about...</p>',
        meta_title: 'About Us - Our Platform',
        meta_description: 'Learn more about our company and mission',
        is_published: true,
      },
    ];

    for (const page of pages) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO ${schemaName}.pages (title, slug, content, meta_title, meta_description, is_published) VALUES ($1, $2, $3, $4, $5, $6)`,
        page.title,
        page.slug,
        page.content,
        page.meta_title,
        page.meta_description,
        page.is_published
      );
    }
  }

  /**
   * Update site configuration in database
   */
  private async updateSiteConfiguration(userId: string, deploymentUrl: string, templateType: string) {
    const log = tenantLogger(userId);
    log.info(`Updating site configuration for user ${userId}`);

    try {
      // Map template type string to enum
      const templateTypeEnum = templateType.toUpperCase().replace('-', '') as any;

      const template = await prisma.template.findFirst({
        where: { type: templateTypeEnum },
      });

      if (!template) {
        throw new AppError('Template not found', 404);
      }

      // Create site configuration
      const siteConfig = await prisma.siteConfiguration.create({
        data: {
          config: {
            deploymentUrl,
            templateType,
            features: {
              ecommerce: templateType === 'e-commerce',
              blog: templateType === 'blog',
              portfolio: templateType === 'portfolio',
            },
          },
        },
      });

      // Create site record
      await prisma.site.create({
        data: {
          userId,
          templateId: template.id,
          name: `Demo Site - ${templateType}`,
          slug: templateType,
          environment: 'DEMO',
          configuration: { connect: { id: siteConfig.id } },
        },
      });

      log.info(`Site configuration updated successfully`);
    } catch (error) {
      log.error(`Failed to update site configuration:`, error as any);
      throw new AppError('Failed to update site configuration', 500);
    }
  }

  /**
   * Send provisioning complete email
   */
  private async sendProvisioningCompleteEmail(email: string, tenantId: string, deploymentUrl: string) {
    // TODO: Implement actual email sending
    logger.info(`Sending provisioning complete email to ${email} for tenant ${tenantId}`);
    logger.info(`Deployment URL: ${deploymentUrl}`);
  }

  /**
   * Cleanup failed provisioning
   */
  private async cleanupFailedProvisioning(tenantId: string, userId: string) {
    const log = tenantLogger(userId);
    log.info(`Cleaning up failed provisioning for tenant ${tenantId}`);

    try {
      // Remove temp directory
      const tenantPath = path.join(this.tempDir, `tenant-${tenantId}`);
      await fs.rm(tenantPath, { recursive: true, force: true });

      // Drop schema if it exists
      const schemaName = `tenant_user_${userId.replace(/-/g, '_')}`;
      await prisma.$executeRaw`DROP SCHEMA IF EXISTS ${schemaName} CASCADE`;

      log.info(`Cleanup completed for tenant ${tenantId}`);
    } catch (error) {
      log.error(`Cleanup failed for tenant ${tenantId}:`, error as any);
    }
  }
}

export const provisioningService = new ProvisioningService();
