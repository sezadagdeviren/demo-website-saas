export const createTenantTablesSql = (schemaName: string) => [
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
    user_id UUID NOT NULL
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
    user_id UUID NOT NULL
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
    user_id UUID NOT NULL
  )`,

    `CREATE TABLE IF NOT EXISTS ${schemaName}.order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES ${schemaName}.orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES ${schemaName}.products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id UUID NOT NULL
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
    user_id UUID NOT NULL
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
    user_id UUID NOT NULL
  )`,

    `CREATE TABLE IF NOT EXISTS ${schemaName}.categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    parent_id INTEGER REFERENCES ${schemaName}.categories(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id UUID NOT NULL
  )`,

    `CREATE TABLE IF NOT EXISTS ${schemaName}.tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id UUID NOT NULL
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
    user_id UUID NOT NULL
  )`,

    `CREATE TABLE IF NOT EXISTS ${schemaName}.settings (
    id SERIAL PRIMARY KEY,
    key VARCHAR(255) NOT NULL,
    value JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id UUID NOT NULL,
    UNIQUE(key, user_id)
  )`,
];

export const createTenantPoliciesSql = (schemaName: string, userId: string) => [
    `ALTER TABLE ${schemaName}.pages ENABLE ROW LEVEL SECURITY`,
    `CREATE POLICY pages_user_policy ON ${schemaName}.pages FOR ALL TO PUBLIC USING (user_id = '${userId}'::uuid)`,

    `ALTER TABLE ${schemaName}.products ENABLE ROW LEVEL SECURITY`,
    `CREATE POLICY products_user_policy ON ${schemaName}.products FOR ALL TO PUBLIC USING (user_id = '${userId}'::uuid)`,

    `ALTER TABLE ${schemaName}.orders ENABLE ROW LEVEL SECURITY`,
    `CREATE POLICY orders_user_policy ON ${schemaName}.orders FOR ALL TO PUBLIC USING (user_id = '${userId}'::uuid)`,

    `ALTER TABLE ${schemaName}.order_items ENABLE ROW LEVEL SECURITY`,
    `CREATE POLICY order_items_user_policy ON ${schemaName}.order_items FOR ALL TO PUBLIC USING (user_id = '${userId}'::uuid)`,

    `ALTER TABLE ${schemaName}.blog_posts ENABLE ROW LEVEL SECURITY`,
    `CREATE POLICY blog_posts_user_policy ON ${schemaName}.blog_posts FOR ALL TO PUBLIC USING (user_id = '${userId}'::uuid)`,

    `ALTER TABLE ${schemaName}.portfolio_items ENABLE ROW LEVEL SECURITY`,
    `CREATE POLICY portfolio_items_user_policy ON ${schemaName}.portfolio_items FOR ALL TO PUBLIC USING (user_id = '${userId}'::uuid)`,

    `ALTER TABLE ${schemaName}.categories ENABLE ROW LEVEL SECURITY`,
    `CREATE POLICY categories_user_policy ON ${schemaName}.categories FOR ALL TO PUBLIC USING (user_id = '${userId}'::uuid)`,

    `ALTER TABLE ${schemaName}.tags ENABLE ROW LEVEL SECURITY`,
    `CREATE POLICY tags_user_policy ON ${schemaName}.tags FOR ALL TO PUBLIC USING (user_id = '${userId}'::uuid)`,

    `ALTER TABLE ${schemaName}.media ENABLE ROW LEVEL SECURITY`,
    `CREATE POLICY media_user_policy ON ${schemaName}.media FOR ALL TO PUBLIC USING (user_id = '${userId}'::uuid)`,

    `ALTER TABLE ${schemaName}.settings ENABLE ROW LEVEL SECURITY`,
    `CREATE POLICY settings_user_policy ON ${schemaName}.settings FOR ALL TO PUBLIC USING (user_id = '${userId}'::uuid)`,
];

export const createTenantIndexesSql = (schemaName: string) => [
    `CREATE INDEX IF NOT EXISTS idx_pages_slug ON ${schemaName}.pages(slug)`,
    `CREATE INDEX IF NOT EXISTS idx_pages_published ON ${schemaName}.pages(is_published)`,
    `CREATE INDEX IF NOT EXISTS idx_pages_org_id ON ${schemaName}.pages(user_id)`,

    `CREATE INDEX IF NOT EXISTS idx_products_sku ON ${schemaName}.products(sku)`,
    `CREATE INDEX IF NOT EXISTS idx_products_active ON ${schemaName}.products(is_active)`,
    `CREATE INDEX IF NOT EXISTS idx_products_org_id ON ${schemaName}.products(user_id)`,

    `CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON ${schemaName}.orders(customer_email)`,
    `CREATE INDEX IF NOT EXISTS idx_orders_status ON ${schemaName}.orders(status)`,
    `CREATE INDEX IF NOT EXISTS idx_orders_created_at ON ${schemaName}.orders(created_at)`,
    `CREATE INDEX IF NOT EXISTS idx_orders_org_id ON ${schemaName}.orders(user_id)`,

    `CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON ${schemaName}.blog_posts(slug)`,
    `CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON ${schemaName}.blog_posts(is_published)`,
    `CREATE INDEX IF NOT EXISTS idx_blog_posts_org_id ON ${schemaName}.blog_posts(user_id)`,

    `CREATE INDEX IF NOT EXISTS idx_portfolio_featured ON ${schemaName}.portfolio_items(is_featured)`,
    `CREATE INDEX IF NOT EXISTS idx_portfolio_category ON ${schemaName}.portfolio_items(category)`,
    `CREATE INDEX IF NOT EXISTS idx_portfolio_org_id ON ${schemaName}.portfolio_items(user_id)`,

    `CREATE INDEX IF NOT EXISTS idx_categories_slug ON ${schemaName}.categories(slug)`,
    `CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON ${schemaName}.categories(parent_id)`,
    `CREATE INDEX IF NOT EXISTS idx_categories_org_id ON ${schemaName}.categories(user_id)`,

    `CREATE INDEX IF NOT EXISTS idx_tags_slug ON ${schemaName}.tags(slug)`,
    `CREATE INDEX IF NOT EXISTS idx_tags_org_id ON ${schemaName}.tags(user_id)`,

    `CREATE INDEX IF NOT EXISTS idx_media_filename ON ${schemaName}.media(filename)`,
    `CREATE INDEX IF NOT EXISTS idx_media_mime_type ON ${schemaName}.media(mime_type)`,
    `CREATE INDEX IF NOT EXISTS idx_media_org_id ON ${schemaName}.media(user_id)`,

    `CREATE INDEX IF NOT EXISTS idx_settings_key ON ${schemaName}.settings(key)`,
    `CREATE INDEX IF NOT EXISTS idx_settings_user_id ON ${schemaName}.settings(user_id)`,
];

export const createTenantTriggersSql = (schemaName: string) => [
    `CREATE OR REPLACE FUNCTION ${schemaName}.update_updated_at_column() RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = CURRENT_TIMESTAMP; RETURN NEW; END; $$ language 'plpgsql'`,

    `CREATE TRIGGER update_pages_updated_at BEFORE UPDATE ON ${schemaName}.pages FOR EACH ROW EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
    `CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON ${schemaName}.products FOR EACH ROW EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
    `CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON ${schemaName}.orders FOR EACH ROW EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
    `CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON ${schemaName}.blog_posts FOR EACH ROW EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
    `CREATE TRIGGER update_portfolio_items_updated_at BEFORE UPDATE ON ${schemaName}.portfolio_items FOR EACH ROW EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
    `CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON ${schemaName}.categories FOR EACH ROW EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
    `CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON ${schemaName}.settings FOR EACH ROW EXECUTE FUNCTION ${schemaName}.update_updated_at_column()`,
];
