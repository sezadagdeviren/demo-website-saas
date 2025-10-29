import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { exec } from 'child_process';
import { promisify } from 'util';
import { env } from '@demo-saas/config';

const execAsync = promisify(exec);

/**
 * Tenant schema service for PostgreSQL schema-based isolation
 */
export class TenantSchemaService {
  /**
   * Create a new tenant schema
   */
  async createTenantSchema(organizationId: string, schemaName: string): Promise<void> {
    const log = tenantLogger(organizationId);
    log.info(`Creating tenant schema: ${schemaName}`);

    try {
      // Create the schema
      await prisma.$executeRaw`CREATE SCHEMA IF NOT EXISTS ${schemaName}`;
      
      // Create tenant-specific tables
      await this.createTenantTables(schemaName);
      
      // Set up row-level security policies
      await this.setupRowLevelSecurity(schemaName, organizationId);
      
      // Create indexes for performance
      await this.createTenantIndexes(schemaName);
      
      // Create functions and triggers
      await this.createTenantFunctions(schemaName);
      
      log.info(`Tenant schema created successfully: ${schemaName}`);
    } catch (error) {
      log.error(`Error creating tenant schema ${schemaName}:`, error);
      throw new AppError('Failed to create tenant schema', 500);
    }
  }

  /**
   * Drop a tenant schema
   */
  async dropTenantSchema(organizationId: string, schemaName: string): Promise<void> {
    const log = tenantLogger(organizationId);
    log.info(`Dropping tenant schema: ${schemaName}`);

    try {
      // Drop the schema and all its contents
      await prisma.$executeRaw`DROP SCHEMA IF EXISTS ${schemaName} CASCADE`;
      
      log.info(`Tenant schema dropped successfully: ${schemaName}`);
    } catch (error) {
      log.error(`Error dropping tenant schema ${schemaName}:`, error);
      throw new AppError('Failed to drop tenant schema', 500);
    }
  }

  /**
   * Create tenant-specific tables
   */
  private async createTenantTables(schemaName: string): Promise<void> {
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
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organization_id UUID NOT NULL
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
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organization_id UUID NOT NULL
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
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organization_id UUID NOT NULL
      )`,
      
      `CREATE TABLE IF NOT EXISTS ${schemaName}.order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES ${schemaName}.orders(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES ${schemaName}.products(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organization_id UUID NOT NULL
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
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organization_id UUID NOT NULL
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
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organization_id UUID NOT NULL
      )`,
      
      `CREATE TABLE IF NOT EXISTS ${schemaName}.categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        parent_id INTEGER REFERENCES ${schemaName}.categories(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organization_id UUID NOT NULL
      )`,
      
      `CREATE TABLE IF NOT EXISTS ${schemaName}.tags (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organization_id UUID NOT NULL
      )`,
      
      `CREATE TABLE IF NOT EXISTS ${schemaName}.media (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL,
        original_name VARCHAR(255),
        mime_type VARCHAR(100),
        size BIGINT,
        url VARCHAR(500),
        alt_text VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organization_id UUID NOT NULL
      )`,
      
      `CREATE TABLE IF NOT EXISTS ${schemaName}.settings (
        id SERIAL PRIMARY KEY,
        key VARCHAR(255) NOT NULL,
        value JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        organization_id UUID NOT NULL,
        UNIQUE(key, organization_id)
      )`,
    ];

    for (const tableSQL of tables) {
      await prisma.$executeRawUnsafe(tableSQL);
    }
  }

  /**
   * Set up row-level security policies
   */
  private async setupRowLevelSecurity(schemaName: string, organizationId: string): Promise<void> {
    const policies = [
      // Pages table policies
      `ALTER TABLE ${schemaName}.pages ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY pages_organization_policy ON ${schemaName}.pages
        FOR ALL TO PUBLIC
        USING (organization_id = '${organizationId}'::uuid)`,
      
      // Products table policies
      `ALTER TABLE ${schemaName}.products ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY products_organization_policy ON ${schemaName}.products
        FOR ALL TO PUBLIC
        USING (organization_id = '${organizationId}'::uuid)`,
      
      // Orders table policies
      `ALTER TABLE ${schemaName}.orders ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY orders_organization_policy ON ${schemaName}.orders
        FOR ALL TO PUBLIC
        USING (organization_id = '${organizationId}'::uuid)`,
      
      // Order items table policies
      `ALTER TABLE ${schemaName}.order_items ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY order_items_organization_policy ON ${schemaName}.order_items
        FOR ALL TO PUBLIC
        USING (organization_id = '${organizationId}'::uuid)`,
      
      // Blog posts table policies
      `ALTER TABLE ${schemaName}.blog_posts ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY blog_posts_organization_policy ON ${schemaName}.blog_posts
        FOR ALL TO PUBLIC
        USING (organization_id = '${organizationId}'::uuid)`,
      
      // Portfolio items table policies
      `ALTER TABLE ${schemaName}.portfolio_items ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY portfolio_items_organization_policy ON ${schemaName}.portfolio_items
        FOR ALL TO PUBLIC
        USING (organization_id = '${organizationId}'::uuid)`,
      
      // Categories table policies
      `ALTER TABLE ${schemaName}.categories ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY categories_organization_policy ON ${schemaName}.categories
        FOR ALL TO PUBLIC
        USING (organization_id = '${organizationId}'::uuid)`,
      
      // Tags table policies
      `ALTER TABLE ${schemaName}.tags ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY tags_organization_policy ON ${schemaName}.tags
        FOR ALL TO PUBLIC
        USING (organization_id = '${organizationId}'::uuid)`,
      
      // Media table policies
      `ALTER TABLE ${schemaName}.media ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY media_organization_policy ON ${schemaName}.media
        FOR ALL TO PUBLIC
        USING (organization_id = '${organizationId}'::uuid)`,
      
      // Settings table policies
      `ALTER TABLE ${schemaName}.settings ENABLE ROW LEVEL SECURITY`,
      `CREATE POLICY settings_organization_policy ON ${schemaName}.settings
        FOR ALL TO PUBLIC
        USING (organization_id = '${organizationId}'::uuid)`,
    ];

    for (const policySQL of policies) {
      await prisma.$executeRawUnsafe(policySQL);
    }
  }

  /**
   * Create tenant-specific indexes
   */
  private async createTenantIndexes(schemaName: string): Promise<void> {
    const indexes = [
      // Pages indexes
      `CREATE INDEX IF NOT EXISTS idx_pages_slug ON ${schemaName}.pages(slug)`,
      `CREATE INDEX IF NOT EXISTS idx_pages_published ON ${schemaName}.pages(is_published)`,
      `CREATE INDEX IF NOT EXISTS idx_pages_org_id ON ${schemaName}.pages(organization_id)`,
      
      // Products indexes
      `CREATE INDEX IF NOT EXISTS idx_products_sku ON ${schemaName}.products(sku)`,
      `CREATE INDEX IF NOT EXISTS idx_products_active ON ${schemaName}.products(is_active)`,
      `CREATE INDEX IF NOT EXISTS idx_products_org_id ON ${schemaName}.products(organization_id)`,
      
      // Orders indexes
      `CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON ${schemaName}.orders(customer_email)`,
      `CREATE INDEX IF NOT EXISTS idx_orders_status ON ${schemaName}.orders(status)`,
      `CREATE INDEX IF NOT EXISTS idx_orders_created_at ON ${schemaName}.orders(created_at)`,
      `CREATE INDEX IF NOT EXISTS idx_orders_org_id ON ${schemaName}.orders(organization_id)`,
      
      // Blog posts indexes
      `CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON ${schemaName}.blog_posts(slug)`,
      `CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON ${schemaName}.blog_posts(is_published)`,
      `CREATE INDEX IF NOT EXISTS idx_blog_posts_org_id ON ${schemaName}.blog_posts(organization_id)`,
      
      // Portfolio items indexes
      `CREATE INDEX IF NOT EXISTS idx_portfolio_featured ON ${schemaName}.portfolio_items(is_featured)`,
      `CREATE INDEX IF NOT EXISTS idx_portfolio_category ON ${schemaName}.portfolio_items(category)`,
      `CREATE INDEX IF NOT EXISTS idx_portfolio_org_id ON ${schemaName}.portfolio_items(organization_id)`,
      
      // Categories indexes
      `CREATE INDEX IF NOT EXISTS idx_categories_slug ON ${schemaName}.categories(slug)`,
      `CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON ${schemaName}.categories(parent_id)`,
      `CREATE INDEX IF NOT EXISTS idx_categories_org_id ON ${schemaName}.categories(organization_id)`,
      
      // Tags indexes
      `CREATE INDEX IF NOT EXISTS idx_tags_slug ON ${schemaName}.tags(slug)`,
      `CREATE INDEX IF NOT EXISTS idx_tags_org_id ON ${schemaName}.tags(organization_id)`,
      
      // Media indexes
      `CREATE INDEX IF NOT EXISTS idx_media_filename ON ${schemaName}.media(filename)`,
      `CREATE INDEX IF NOT EXISTS idx_media_mime_type ON ${schemaName}.media(mime_type)`,
      `CREATE INDEX IF NOT EXISTS idx_media_org_id ON ${schemaName}.media(organization_id)`,
      
      // Settings indexes
      `CREATE INDEX IF NOT EXISTS idx_settings_key ON ${schemaName}.settings(key)`,
      `CREATE INDEX IF NOT EXISTS idx_settings_org_id ON ${schemaName}.settings(organization_id)`,
    ];

    for (const indexSQL of indexes) {
      await prisma.$executeRawUnsafe(indexSQL);
    }
  }

  /**
   * Create tenant-specific functions
   */
  private async createTenantFunctions(schemaName: string): Promise<void> {
    const functions = [
      // Function to update updated_at timestamp
      `CREATE OR REPLACE FUNCTION ${schemaName}.update_updated_at_column()
        RETURNS TRIGGER AS $$
        BEGIN
          NEW.updated_at = CURRENT_TIMESTAMP;
          RETURN NEW;
        END;
        $$ language 'plpgsql'`,
      
      // Trigger for pages table
      `CREATE TRIGGER update_pages_updated_at
        BEFORE UPDATE ON ${schemaName}.pages
        FOR EACH ROW
        EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
      
      // Trigger for products table
      `CREATE TRIGGER update_products_updated_at
        BEFORE UPDATE ON ${schemaName}.products
        FOR EACH ROW
        EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
      
      // Trigger for orders table
      `CREATE TRIGGER update_orders_updated_at
        BEFORE UPDATE ON ${schemaName}.orders
        FOR EACH ROW
        EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
      
      // Trigger for blog_posts table
      `CREATE TRIGGER update_blog_posts_updated_at
        BEFORE UPDATE ON ${schemaName}.blog_posts
        FOR EACH ROW
        EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
      
      // Trigger for portfolio_items table
      `CREATE TRIGGER update_portfolio_items_updated_at
        BEFORE UPDATE ON ${schemaName}.portfolio_items
        FOR EACH ROW
        EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
      
      // Trigger for categories table
      `CREATE TRIGGER update_categories_updated_at
        BEFORE UPDATE ON ${schemaName}.categories
        FOR EACH ROW
        EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
      
      // Trigger for settings table
      `CREATE TRIGGER update_settings_updated_at
        BEFORE UPDATE ON ${schemaName}.settings
        FOR EACH ROW
        EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
    ];

    for (const functionSQL of functions) {
      await prisma.$executeRawUnsafe(functionSQL);
    }
  }

  /**
   * Get tenant schema information
   */
  async getTenantSchemaInfo(schemaName: string): Promise<{
    exists: boolean;
    tables: string[];
    size: string;
  }> {
    try {
      // Check if schema exists
      const schemaExists = await prisma.$queryRaw`
        SELECT EXISTS(
          SELECT 1 FROM information_schema.schemata 
          WHERE schema_name = ${schemaName}
        )
      ` as [{ exists: boolean }];

      if (!schemaExists[0].exists) {
        return {
          exists: false,
          tables: [],
          size: '0 MB',
        };
      }

      // Get tables in schema
      const tables = await prisma.$queryRaw`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = ${schemaName}
        AND table_type = 'BASE TABLE'
      ` as Array<{ table_name: string }>;

      // Get schema size
      const sizeResult = await prisma.$queryRaw`
        SELECT pg_size_pretty(pg_database_size(current_database())) as size
      ` as [{ size: string }];

      return {
        exists: true,
        tables: tables.map(t => t.table_name),
        size: sizeResult[0].size,
      };
    } catch (error) {
      logger.error(`Error getting schema info for ${schemaName}:`, error);
      throw new AppError('Failed to get schema information', 500);
    }
  }

  /**
   * Migrate tenant data between schemas
   */
  async migrateTenantData(
    sourceSchema: string,
    targetSchema: string,
    organizationId: string
  ): Promise<void> {
    const log = tenantLogger(organizationId);
    log.info(`Migrating tenant data from ${sourceSchema} to ${targetSchema}`);

    try {
      // Get all tables in source schema
      const tables = await prisma.$queryRaw`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = ${sourceSchema}
        AND table_type = 'BASE TABLE'
      ` as Array<{ table_name: string }>;

      // Migrate each table
      for (const table of tables) {
        const tableName = table.table_name;
        
        // Copy data from source to target schema
        await prisma.$executeRawUnsafe(`
          INSERT INTO ${targetSchema}.${tableName}
          SELECT * FROM ${sourceSchema}.${tableName}
          WHERE organization_id = '${organizationId}'::uuid
          ON CONFLICT DO NOTHING
        `);
        
        log.debug(`Migrated table: ${tableName}`);
      }

      log.info(`Tenant data migration completed from ${sourceSchema} to ${targetSchema}`);
    } catch (error) {
      log.error(`Error migrating tenant data:`, error);
      throw new AppError('Failed to migrate tenant data', 500);
    }
  }

  /**
   * Backup tenant schema
   */
  async backupTenantSchema(schemaName: string, backupPath: string): Promise<void> {
    try {
      // Create schema backup using pg_dump
      const command = `pg_dump -h ${env.DATABASE_URL.split('@')[1].split('/')[0].split(':')[0]} -U ${env.DATABASE_URL.split('://')[1].split(':')[0]} -d ${env.DATABASE_URL.split('/').pop()} -n ${schemaName} -f ${backupPath}`;
      
      await execAsync(command);
      
      logger.info(`Schema backup created: ${schemaName} -> ${backupPath}`);
    } catch (error) {
      logger.error(`Error backing up schema ${schemaName}:`, error);
      throw new AppError('Failed to backup schema', 500);
    }
  }

  /**
   * Restore tenant schema
   */
  async restoreTenantSchema(schemaName: string, backupPath: string): Promise<void> {
    try {
      // Restore schema using psql
      const command = `psql "${env.DATABASE_URL}" -f ${backupPath}`;
      
      await execAsync(command);
      
      logger.info(`Schema restored: ${backupPath} -> ${schemaName}`);
    } catch (error) {
      logger.error(`Error restoring schema ${schemaName}:`, error);
      throw new AppError('Failed to restore schema', 500);
    }
  }

  /**
   * Get schema statistics
   */
  async getSchemaStatistics(schemaName: string): Promise<{
    tableCount: number;
    totalRows: number;
    totalSize: string;
    tableStats: Array<{
      tableName: string;
      rowCount: number;
      size: string;
    }>;
  }> {
    try {
      // Get table count
      const tableCountResult = await prisma.$queryRaw`
        SELECT COUNT(*) as count
        FROM information_schema.tables
        WHERE table_schema = ${schemaName}
        AND table_type = 'BASE TABLE'
      ` as [{ count: bigint }];

      // Get total rows and size for each table
      const tableStats = await prisma.$queryRaw`
        SELECT 
          t.table_name,
          COALESCE(s.n_tup_ins - s.n_tup_del, 0) as row_count,
          pg_size_pretty(pg_total_relation_size(c.oid)) as size
        FROM information_schema.tables t
        LEFT JOIN pg_class c ON c.relname = t.table_name
        LEFT JOIN pg_stat_user_tables s ON s.relname = t.table_name
        WHERE t.table_schema = ${schemaName}
        AND t.table_type = 'BASE TABLE'
        ORDER BY t.table_name
      ` as Array<{
        table_name: string;
        row_count: bigint;
        size: string;
      }>;

      const totalRows = tableStats.reduce((sum, table) => sum + Number(table.row_count), 0);
      const totalSize = tableStats.reduce((sum, table) => {
        const sizeStr = table.size.replace(/[^\d.]/g, '');
        return sum + parseFloat(sizeStr || '0');
      }, 0);

      return {
        tableCount: Number(tableCountResult[0].count),
        totalRows,
        totalSize: `${totalSize.toFixed(2)} MB`,
        tableStats: tableStats.map(table => ({
          tableName: table.table_name,
          rowCount: Number(table.row_count),
          size: table.size,
        })),
      };
    } catch (error) {
      logger.error(`Error getting schema statistics for ${schemaName}:`, error);
      throw new AppError('Failed to get schema statistics', 500);
    }
  }
}
