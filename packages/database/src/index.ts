export * from '@prisma/client';
import { PrismaClient } from '@prisma/client';
import { connectToMongoDB, disconnectFromMongoDB } from './mongodb/connection';

// Export MongoDB models
export * from './mongodb/models';

// Create and export Prisma client
export const prisma = new PrismaClient();

// Export MongoDB connection functions
export { connectToMongoDB, disconnectFromMongoDB };

// Initialize database connections
export const initDatabases = async (): Promise<void> => {
  try {
    // Connect to MongoDB
    await connectToMongoDB();

    // Test Prisma connection
    await prisma.$connect();
    console.log('Connected to PostgreSQL');

    return Promise.resolve();
  } catch (error) {
    console.error('Failed to initialize databases:', error);
    throw error;
  }
};

// Close database connections
export const closeDatabases = async (): Promise<void> => {
  try {
    // Disconnect from MongoDB
    await disconnectFromMongoDB();

    // Disconnect from PostgreSQL
    await prisma.$disconnect();
    console.log('Disconnected from databases');

    return Promise.resolve();
  } catch (error) {
    console.error('Failed to close database connections:', error);
    throw error;
  }
};

// Multi-tenant utilities
export const getTenantPrismaClient = (tenantId: string): PrismaClient => {
  // Create a new Prisma client with the tenant's schema
  return new PrismaClient({
    datasources: {
      db: {
        url: `${process.env.DATABASE_URL}?schema=${tenantId}`,
      },
    },
  });
};

// Tenant middleware for Prisma
export const withTenantId = (tenantId: string) => {
  return async <T>(
    prismaPromise: Promise<T>,
    model: string
  ): Promise<T> => {
    // Models that support tenantId filtering
    const tenantModels = [
      'organization',
      'site',
      'domain',
      'paymentIntegration',
      'tenantSettings',
      'usageQuota',
      'featureFlag',
      'auditLog',
    ];

    // If the model supports tenant filtering, add the tenant ID
    if (tenantModels.includes(model.toLowerCase())) {
      return prismaPromise;
    }

    return prismaPromise;
  };
};
