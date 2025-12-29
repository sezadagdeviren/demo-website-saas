import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { exec } from 'child_process';
import { promisify } from 'util';
import { env } from '@demo-saas/config';
import {
  createTenantTablesSql,
  createTenantPoliciesSql,
  createTenantIndexesSql,
  createTenantTriggersSql
} from './tenantSqlDefinitions';

const execAsync = promisify(exec);

export const createTenantPermissionsSql = (schemaName: string) => [
  `GRANT USAGE ON SCHEMA ${schemaName} TO PUBLIC`,
  `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA ${schemaName} TO PUBLIC`,
  `GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA ${schemaName} TO PUBLIC`,
  `ALTER DEFAULT PRIVILEGES IN SCHEMA ${schemaName} GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO PUBLIC`,
  `ALTER DEFAULT PRIVILEGES IN SCHEMA ${schemaName} GRANT USAGE, SELECT ON SEQUENCES TO PUBLIC`,
];

export class TenantSchemaService {
  async createTenantSchema(userId: string, schemaName: string): Promise<void> {
    const log = tenantLogger(userId);
    log.info(`Creating tenant schema: ${schemaName}`);

    try {
      await prisma.$executeRaw`CREATE SCHEMA IF NOT EXISTS ${schemaName}`;

      for (const sql of createTenantTablesSql(schemaName)) {
        await prisma.$executeRawUnsafe(sql);
      }

      for (const sql of createTenantPoliciesSql(schemaName, userId)) {
        await prisma.$executeRawUnsafe(sql);
      }

      for (const sql of createTenantIndexesSql(schemaName)) {
        await prisma.$executeRawUnsafe(sql);
      }

      for (const sql of createTenantTriggersSql(schemaName)) {
        await prisma.$executeRawUnsafe(sql);
      }

      for (const sql of createTenantPermissionsSql(schemaName)) {
        await prisma.$executeRawUnsafe(sql);
      }

      log.info(`Tenant schema created successfully: ${schemaName}`);
    } catch (error) {
      log.error(`Error creating tenant schema ${schemaName}:`, error as any);
      throw new AppError('Failed to create tenant schema', 500);
    }
  }

  async dropTenantSchema(userId: string, schemaName: string): Promise<void> {
    const log = tenantLogger(userId);
    try {
      await prisma.$executeRaw`DROP SCHEMA IF EXISTS ${schemaName} CASCADE`;
      log.info(`Tenant schema dropped successfully: ${schemaName}`);
    } catch (error) {
      log.error(`Error dropping tenant schema ${schemaName}:`, error as any);
      throw new AppError('Failed to drop tenant schema', 500);
    }
  }

  async getTenantSchemaInfo(schemaName: string) {
    try {
      const schemaExists = await prisma.$queryRaw`SELECT EXISTS(SELECT 1 FROM information_schema.schemata WHERE schema_name = ${schemaName})` as [{ exists: boolean }];
      if (!schemaExists[0].exists) return { exists: false, tables: [], size: '0 MB' };

      const tables = await prisma.$queryRaw`SELECT table_name FROM information_schema.tables WHERE table_schema = ${schemaName} AND table_type = 'BASE TABLE'` as Array<{ table_name: string }>;
      const sizeResult = await prisma.$queryRaw`SELECT pg_size_pretty(pg_database_size(current_database())) as size` as [{ size: string }];

      return { exists: true, tables: tables.map(t => t.table_name), size: sizeResult[0].size };
    } catch (error) {
      logger.error(`Error getting schema info for ${schemaName}:`, error as any);
      throw new AppError('Failed to get schema information', 500);
    }
  }

  async migrateTenantData(sourceSchema: string, targetSchema: string, userId: string): Promise<void> {
    const log = tenantLogger(userId);
    try {
      const tables = await prisma.$queryRaw`SELECT table_name FROM information_schema.tables WHERE table_schema = ${sourceSchema} AND table_type = 'BASE TABLE'` as Array<{ table_name: string }>;
      for (const table of tables) {
        await prisma.$executeRawUnsafe(`INSERT INTO ${targetSchema}.${table.table_name} SELECT * FROM ${sourceSchema}.${table.table_name} WHERE user_id = '${userId}'::uuid ON CONFLICT DO NOTHING`);
      }
      log.info(`Tenant data migration completed from ${sourceSchema} to ${targetSchema}`);
    } catch (error) {
      log.error(`Error migrating tenant data:`, error as any);
      throw new AppError('Failed to migrate tenant data', 500);
    }
  }

  async backupTenantSchema(schemaName: string, backupPath: string): Promise<void> {
    try {
      const host = env.DATABASE_URL.split('@')[1].split('/')[0].split(':')[0];
      const user = env.DATABASE_URL.split('://')[1].split(':')[0];
      const db = env.DATABASE_URL.split('/').pop();
      const command = `pg_dump -h ${host} -U ${user} -d ${db} -n ${schemaName} -f ${backupPath}`;
      await execAsync(command);
      logger.info(`Schema backup created: ${schemaName} -> ${backupPath}`);
    } catch (error) {
      logger.error(`Error backing up schema ${schemaName}:`, error as any);
      throw new AppError('Failed to backup schema', 500);
    }
  }

  async restoreTenantSchema(schemaName: string, backupPath: string): Promise<void> {
    try {
      const command = `psql "${env.DATABASE_URL}" -f ${backupPath}`;
      await execAsync(command);
      logger.info(`Schema restored: ${backupPath} -> ${schemaName}`);
    } catch (error) {
      logger.error(`Error restoring schema ${schemaName}:`, error as any);
      throw new AppError('Failed to restore schema', 500);
    }
  }

  async getSchemaStatistics(schemaName: string) {
    try {
      const tableCountResult = await prisma.$queryRaw`SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = ${schemaName} AND table_type = 'BASE TABLE'` as [{ count: bigint }];
      const tableStats = await prisma.$queryRaw`
        SELECT t.table_name, COALESCE(s.n_tup_ins - s.n_tup_del, 0) as row_count, pg_size_pretty(pg_total_relation_size(c.oid)) as size
        FROM information_schema.tables t
        LEFT JOIN pg_class c ON c.relname = t.table_name
        LEFT JOIN pg_stat_user_tables s ON s.relname = t.table_name
        WHERE t.table_schema = ${schemaName} AND t.table_type = 'BASE TABLE'
        ORDER BY t.table_name
      ` as Array<{ table_name: string; row_count: bigint; size: string; }>;

      return {
        tableCount: Number(tableCountResult[0].count),
        totalRows: tableStats.reduce((sum, t) => sum + Number(t.row_count), 0),
        tableStats: tableStats.map(t => ({ tableName: t.table_name, rowCount: Number(t.row_count), size: t.size }))
      };
    } catch (error) {
      logger.error(`Error getting stats for ${schemaName}:`, error as any);
      throw new AppError('Failed to get schema statistics', 500);
    }
  }
}
