import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

import fs from 'fs';

// Load environment variables
const findEnv = () => {
  const rootEnv = path.resolve(process.cwd(), '../../.env');
  const localEnv = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(rootEnv)) return rootEnv;
  return localEnv;
};

dotenv.config({ path: findEnv() });

// Fallback logic for database variables (Ensure they exist before Zod validation)
if (!process.env.DATABASE_URL && process.env.POSTGRES_URL) {
  process.env.DATABASE_URL = process.env.POSTGRES_URL;
}
if (!process.env.MONGODB_URI && process.env.MONGODB_URL) {
  process.env.MONGODB_URI = process.env.MONGODB_URL;
}

// Define environment variables schema
const envSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().transform(val => parseInt(val, 10)).default('3000'),
  API_URL: z.string().url().default('https://api.digitalcrossmarketing.com'),
  APP_URL: z.string().url().default('https://digitalcrossmarketing.com'),

  // Database
  DATABASE_URL: z.string().min(1),
  MONGODB_URI: z.string().min(1),

  // Redis
  REDIS_URL: z.string().min(1),

  // Storage (optional - either AWS or Cloudinary)
  AWS_REGION: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  S3_BUCKET: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // Authentication
  JWT_SECRET: z.string().min(1),
  JWT_EXPIRATION: z.string().default('1d'),
  COOKIE_SECRET: z.string().min(1),
  NEXTAUTH_SECRET: z.string().min(1),
  NEXTAUTH_URL: z.string().url().optional(),

  // Cloud & Automation
  CLOUDFLARE_API_TOKEN: z.string().optional(),
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  PLATFORM_IP: z.string().optional(),

  // PayPal (optional)
  PAYPAL_CLIENT_ID: z.string().optional(),
  PAYPAL_CLIENT_SECRET: z.string().optional(),
  PAYPAL_WEBHOOK_ID: z.string().optional(),

  // Feature Flags (optional)
  FEATURE_FLAGS_API_KEY: z.string().optional(),

  // Monitoring (optional)
  SENTRY_DSN: z.string().optional(),
  LOGROCKET_APP_ID: z.string().optional(),

  // Email (optional)
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().transform(val => val ? parseInt(val, 10) : undefined).optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  EMAIL_FROM: z.string().email().optional(),

  // Multi-Tenant
  DEFAULT_TENANT_SCHEMA: z.string().default('public'),
  TENANT_ISOLATION_STRATEGY: z.enum(['schema', 'row', 'hybrid']).default('schema'),
});

// Parse environment variables
const envParse = () => {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Invalid environment variables:');
      error.errors.forEach(err => {
        console.error(`   - ${err.path.join('.')}: ${err.message}`);
      });
    }
    throw new Error('Invalid environment variables');
  }
};

// Export validated environment variables
export const env = envParse();

// Export AWS configuration
export * from './aws';
export * from './aws-security';
export * from './aws-storage';
export * from './aws-production-security';

// Feature flags configuration
export const featureFlags = {
  AI_CONTENT_GENERATION: 'ai_content',
  SOCIAL_MEDIA_INTEGRATION: 'social_media',
  ADVANCED_ANALYTICS: 'analytics',
  SEO_TOOLS: 'seo_tools',
  MULTI_LANGUAGE: 'multi_language',
  CUSTOM_DOMAIN: 'custom_domain',
} as const;

// Tenant isolation strategies
export enum TenantIsolationStrategy {
  SCHEMA = 'schema',
  ROW = 'row',
  HYBRID = 'hybrid',
}

// Tenant lifecycle stages
export enum TenantLifecycleStage {
  ONBOARDING = 'onboarding',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  OFFBOARDING = 'offboarding',
  ARCHIVED = 'archived',
}

// Template types
export enum TemplateType {
  ECOMMERCE = 'ECOMMERCE',
  PORTFOLIO = 'PORTFOLIO',
  BLOG = 'BLOG',
  LANDING = 'LANDING',
}

// Environment types
export enum EnvironmentType {
  DEMO = 'DEMO',
  PRODUCTION = 'PRODUCTION',
}

// Quota types
export enum QuotaType {
  API_CALLS = 'API_CALLS',
  STORAGE = 'STORAGE',
  BANDWIDTH = 'BANDWIDTH',
  TRANSACTIONS = 'TRANSACTIONS',
}

// Default quotas by plan
export const defaultQuotas = {
  free: {
    [QuotaType.API_CALLS]: 1000,
    [QuotaType.STORAGE]: 500 * 1024 * 1024, // 500MB
    [QuotaType.BANDWIDTH]: 10 * 1024 * 1024 * 1024, // 10GB
    [QuotaType.TRANSACTIONS]: 100,
  },
  pro: {
    [QuotaType.API_CALLS]: 10000,
    [QuotaType.STORAGE]: 5 * 1024 * 1024 * 1024, // 5GB
    [QuotaType.BANDWIDTH]: 50 * 1024 * 1024 * 1024, // 50GB
    [QuotaType.TRANSACTIONS]: 1000,
  },
  business: {
    [QuotaType.API_CALLS]: 100000,
    [QuotaType.STORAGE]: 20 * 1024 * 1024 * 1024, // 20GB
    [QuotaType.BANDWIDTH]: 200 * 1024 * 1024 * 1024, // 200GB
    [QuotaType.TRANSACTIONS]: 10000,
  },
};

// Default feature flags by plan
export const defaultFeatureFlags = {
  free: {
    [featureFlags.CUSTOM_DOMAIN]: false,
    [featureFlags.AI_CONTENT_GENERATION]: false,
    [featureFlags.SOCIAL_MEDIA_INTEGRATION]: false,
    [featureFlags.ADVANCED_ANALYTICS]: false,
    [featureFlags.SEO_TOOLS]: false,
    [featureFlags.MULTI_LANGUAGE]: false,
  },
  pro: {
    [featureFlags.CUSTOM_DOMAIN]: true,
    [featureFlags.AI_CONTENT_GENERATION]: false,
    [featureFlags.SOCIAL_MEDIA_INTEGRATION]: true,
    [featureFlags.ADVANCED_ANALYTICS]: true,
    [featureFlags.SEO_TOOLS]: true,
    [featureFlags.MULTI_LANGUAGE]: false,
  },
  business: {
    [featureFlags.CUSTOM_DOMAIN]: true,
    [featureFlags.AI_CONTENT_GENERATION]: true,
    [featureFlags.SOCIAL_MEDIA_INTEGRATION]: true,
    [featureFlags.ADVANCED_ANALYTICS]: true,
    [featureFlags.SEO_TOOLS]: true,
    [featureFlags.MULTI_LANGUAGE]: true,
  },
};

// API rate limits by plan
export const apiRateLimits = {
  free: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
  },
  pro: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 300, // limit each IP to 300 requests per windowMs
  },
  business: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // limit each IP to 1000 requests per windowMs
  },
};

// SLA definitions
export const slaDefinitions = {
  uptime: {
    free: 99.5, // 99.5% uptime
    pro: 99.9, // 99.9% uptime
    business: 99.95, // 99.95% uptime
  },
  responseTime: {
    free: 500, // 500ms
    pro: 300, // 300ms
    business: 200, // 200ms
  },
  support: {
    free: 48, // 48 hours
    pro: 24, // 24 hours
    business: 4, // 4 hours
  },
};
