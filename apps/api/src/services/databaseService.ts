import { prisma } from '@demo-saas/database';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { env } from '@demo-saas/config';

export class DatabaseService {
    /**
     * Creates a new PostgreSQL database for a tenant
     */
    async createTenantDatabase(dbName: string): Promise<void> {
        logger.info(`Creating isolated database: ${dbName}`);

        try {
            // Check if database already exists
            const exists = await prisma.$queryRawUnsafe<{ exists: boolean }[]>(
                `SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = $1)`,
                dbName
            );

            if (exists[0]?.exists) {
                logger.warn(`Database ${dbName} already exists, skipping creation.`);
                return;
            }

            // CREATE DATABASE cannot be run in a transaction
            // Prisma's $executeRaw might wrap it in a transaction depending on the version/driver
            // Using a raw query directly
            await prisma.$executeRawUnsafe(`CREATE DATABASE ${dbName}`);

            logger.info(`Successfully created database: ${dbName}`);
        } catch (error: any) {
            logger.error(`Error creating database ${dbName}:`, error.message);
            // In some environments, we might need a separate connection to 'postgres' DB to create others
            throw new AppError(`Failed to create tenant database: ${error.message}`, 500);
        }
    }

    /**
   * Returns a connection string for a specific tenant database
   */
    getTenantDatabaseUrl(dbName: string, internal: boolean = false): string {
        const baseUri = env.DATABASE_URL;
        const url = new URL(baseUri);

        if (internal) {
            // Inside docker network, we should use the service name and default port
            url.hostname = process.env.DB_INTERNAL_HOST || 'demo_saas_postgres';
            url.port = '5432';
        }

        url.pathname = `/${dbName}`;
        return url.toString();
    }

    /**
     * Logic to run initial schema on the new database
     * (e.g., using prisma migrate deploy or raw sql)
     */
    async initializeSchema(dbName: string): Promise<void> {
        logger.info(`Initializing schema for ${dbName}...`);

        try {
            const { execSync } = await import('child_process');
            const path = await import('path');

            // We use the host-reachable URL for initialization from the API service
            const tenantDbUrl = this.getTenantDatabaseUrl(dbName, false);

            // We use the absolute path to prisma in the database package
            const prismaPath = path.resolve(process.cwd(), '../../packages/database/node_modules/.bin/prisma');
            const schemaPath = path.resolve(process.cwd(), '../../packages/database/prisma/schema.prisma');

            logger.info(`Running prisma db push for ${dbName} using ${tenantDbUrl.replace(/:[^:]*@/, ':****@')}`);

            execSync(`DATABASE_URL="${tenantDbUrl}" ${prismaPath} db push --schema=${schemaPath} --accept-data-loss`, {
                cwd: process.cwd(),
                stdio: 'pipe',
                env: { ...process.env, DATABASE_URL: tenantDbUrl }
            });

            logger.info(`Schema initialization successful for ${dbName}`);
        } catch (error: any) {
            logger.error(`Failed to initialize schema for ${dbName}: ${error.stderr?.toString() || error.message}`);
        }
    }
}

export const databaseService = new DatabaseService();
