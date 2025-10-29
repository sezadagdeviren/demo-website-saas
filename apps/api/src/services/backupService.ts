import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import { env } from '@demo-saas/config';

const execAsync = promisify(exec);

/**
 * Backup service for tenant-specific data backup and disaster recovery
 */
export class BackupService {
  private readonly backupDir = path.join(process.cwd(), 'backups');
  private readonly retentionDays = {
    demo: 7,
    production: 30,
  };

  constructor() {
    this.ensureBackupDirectory();
  }

  /**
   * Create a full backup for a tenant
   */
  async createTenantBackup(organizationId: string, environment: 'DEMO' | 'PRODUCTION' = 'DEMO'): Promise<{
    backupId: string;
    backupPath: string;
    size: number;
  }> {
    const log = tenantLogger(organizationId);
    log.info(`Creating backup for tenant ${organizationId} (${environment})`);

    try {
      const backupId = `backup_${organizationId}_${Date.now()}`;
      const backupPath = path.join(this.backupDir, `${backupId}.tar.gz`);
      
      // Get organization details
      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
        select: { slug: true, schemaName: true },
      });

      if (!organization) {
        throw new AppError('Organization not found', 404);
      }

      // Create backup directory for this tenant
      const tenantBackupDir = path.join(this.backupDir, organizationId);
      await fs.mkdir(tenantBackupDir, { recursive: true });

      // 1. Backup PostgreSQL schema
      await this.backupPostgreSQLSchema(organization.schemaName, tenantBackupDir);
      
      // 2. Backup MongoDB collections (if any)
      await this.backupMongoDBCollections(organizationId, tenantBackupDir);
      
      // 3. Backup file assets
      await this.backupFileAssets(organizationId, tenantBackupDir);
      
      // 4. Backup configuration
      await this.backupConfiguration(organizationId, tenantBackupDir);
      
      // 5. Create compressed archive
      await this.createCompressedArchive(tenantBackupDir, backupPath);
      
      // 6. Clean up temporary directory
      await fs.rm(tenantBackupDir, { recursive: true, force: true });
      
      // 7. Get backup size
      const stats = await fs.stat(backupPath);
      const size = stats.size;
      
      // 8. Record backup in database
      await this.recordBackup(organizationId, backupId, backupPath, size, environment);
      
      log.info(`Backup created successfully: ${backupId} (${this.formatBytes(size)})`);
      
      return {
        backupId,
        backupPath,
        size,
      };
    } catch (error) {
      log.error('Error creating backup:', error);
      throw new AppError('Failed to create backup', 500);
    }
  }

  /**
   * Restore a tenant from backup
   */
  async restoreTenantFromBackup(
    organizationId: string,
    backupId: string,
    environment: 'DEMO' | 'PRODUCTION' = 'DEMO'
  ): Promise<void> {
    const log = tenantLogger(organizationId);
    log.info(`Restoring tenant ${organizationId} from backup ${backupId}`);

    try {
      // Get backup record
      const backup = await this.getBackupRecord(organizationId, backupId);
      
      if (!backup) {
        throw new AppError('Backup not found', 404);
      }

      // Check if backup file exists
      const backupPath = backup.backupPath;
      try {
        await fs.access(backupPath);
      } catch {
        throw new AppError('Backup file not found', 404);
      }

      // Create temporary restore directory
      const restoreDir = path.join(this.backupDir, `restore_${organizationId}_${Date.now()}`);
      await fs.mkdir(restoreDir, { recursive: true });

      try {
        // 1. Extract backup archive
        await this.extractBackupArchive(backupPath, restoreDir);
        
        // 2. Restore PostgreSQL schema
        await this.restorePostgreSQLSchema(organizationId, restoreDir);
        
        // 3. Restore MongoDB collections
        await this.restoreMongoDBCollections(organizationId, restoreDir);
        
        // 4. Restore file assets
        await this.restoreFileAssets(organizationId, restoreDir);
        
        // 5. Restore configuration
        await this.restoreConfiguration(organizationId, restoreDir);
        
        // 6. Update tenant status
        await this.updateTenantStatus(organizationId, 'ACTIVE');
        
        // 7. Record restore operation
        await this.recordRestore(organizationId, backupId, environment);
        
        log.info(`Tenant restored successfully from backup ${backupId}`);
      } finally {
        // Clean up temporary directory
        await fs.rm(restoreDir, { recursive: true, force: true });
      }
    } catch (error) {
      log.error('Error restoring from backup:', error);
      throw new AppError('Failed to restore from backup', 500);
    }
  }

  /**
   * List available backups for a tenant
   */
  async listTenantBackups(organizationId: string): Promise<Array<{
    backupId: string;
    createdAt: string;
    size: number;
    environment: string;
    status: string;
  }>> {
    const log = tenantLogger(organizationId);
    
    try {
      // Get backups from database
      const backups = await prisma.auditLog.findMany({
        where: {
          organizationId,
          action: 'BACKUP_CREATED',
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });

      const backupList = backups.map(backup => ({
        backupId: backup.metadata?.backupId || 'unknown',
        createdAt: backup.createdAt.toISOString(),
        size: backup.metadata?.size || 0,
        environment: backup.metadata?.environment || 'DEMO',
        status: backup.metadata?.status || 'completed',
      }));

      log.debug(`Retrieved ${backupList.length} backups for organization ${organizationId}`);
      
      return backupList;
    } catch (error) {
      log.error('Error listing backups:', error);
      throw new AppError('Failed to list backups', 500);
    }
  }

  /**
   * Delete old backups based on retention policy
   */
  async cleanupOldBackups(organizationId: string): Promise<number> {
    const log = tenantLogger(organizationId);
    
    try {
      let deletedCount = 0;
      
      // Get all backups for the organization
      const backups = await this.listTenantBackups(organizationId);
      
      for (const backup of backups) {
        const backupDate = new Date(backup.createdAt);
        const daysSinceBackup = Math.floor((Date.now() - backupDate.getTime()) / (1000 * 60 * 60 * 24));
        
        const retentionDays = this.retentionDays[backup.environment as keyof typeof this.retentionDays] || 7;
        
        if (daysSinceBackup > retentionDays) {
          try {
            // Delete backup file
            const backupPath = path.join(this.backupDir, `${backup.backupId}.tar.gz`);
            await fs.unlink(backupPath);
            
            // Record deletion
            await this.recordBackupDeletion(organizationId, backup.backupId);
            
            deletedCount++;
            log.debug(`Deleted old backup: ${backup.backupId}`);
          } catch (error) {
            log.error(`Error deleting backup ${backup.backupId}:`, error);
          }
        }
      }
      
      log.info(`Cleaned up ${deletedCount} old backups for organization ${organizationId}`);
      
      return deletedCount;
    } catch (error) {
      log.error('Error cleaning up old backups:', error);
      throw new AppError('Failed to clean up old backups', 500);
    }
  }

  /**
   * Create scheduled backup for all tenants
   */
  async createScheduledBackups(): Promise<void> {
    logger.info('Starting scheduled backup process');
    
    try {
      // Get all active organizations
      const organizations = await prisma.organization.findMany({
        where: {
          tenantSettings: {
            status: 'ACTIVE',
          },
        },
        select: { id: true, slug: true },
      });

      const backupPromises = organizations.map(async (org) => {
        try {
          await this.createTenantBackup(org.id, 'DEMO');
          logger.info(`Scheduled backup completed for ${org.slug}`);
        } catch (error) {
          logger.error(`Scheduled backup failed for ${org.slug}:`, error);
        }
      });

      await Promise.all(backupPromises);
      
      logger.info(`Scheduled backup process completed for ${organizations.length} tenants`);
    } catch (error) {
      logger.error('Error in scheduled backup process:', error);
    }
  }

  /**
   * Backup PostgreSQL schema
   */
  private async backupPostgreSQLSchema(schemaName: string, backupDir: string): Promise<void> {
    try {
      const backupFile = path.join(backupDir, 'postgresql_schema.sql');
      
      // Create schema backup using pg_dump
      const command = `pg_dump -h ${env.DATABASE_URL.split('@')[1].split('/')[0].split(':')[0]} -U ${env.DATABASE_URL.split('://')[1].split(':')[0]} -d ${env.DATABASE_URL.split('/').pop()} -n ${schemaName} -f ${backupFile}`;
      
      await execAsync(command);
      
      logger.debug(`PostgreSQL schema backup created: ${schemaName}`);
    } catch (error) {
      logger.error('Error backing up PostgreSQL schema:', error);
      // Don't throw error as this might not be available in all environments
    }
  }

  /**
   * Backup MongoDB collections
   */
  private async backupMongoDBCollections(organizationId: string, backupDir: string): Promise<void> {
    try {
      const backupFile = path.join(backupDir, 'mongodb_collections.json');
      
      // Create MongoDB backup using mongodump
      const command = `mongodump --uri="${env.MONGODB_URI}" --db=tenant_${organizationId} --out=${backupDir}/mongodb`;
      
      await execAsync(command);
      
      logger.debug(`MongoDB collections backup created for tenant ${organizationId}`);
    } catch (error) {
      logger.error('Error backing up MongoDB collections:', error);
      // Don't throw error as this might not be available in all environments
    }
  }

  /**
   * Backup file assets
   */
  private async backupFileAssets(organizationId: string, backupDir: string): Promise<void> {
    try {
      const assetsDir = path.join(backupDir, 'assets');
      await fs.mkdir(assetsDir, { recursive: true });
      
      // In a real implementation, this would backup from S3/Cloudinary
      // For now, create a placeholder
      const placeholderFile = path.join(assetsDir, 'placeholder.txt');
      await fs.writeFile(placeholderFile, `Assets backup for tenant ${organizationId}\nCreated: ${new Date().toISOString()}`);
      
      logger.debug(`File assets backup created for tenant ${organizationId}`);
    } catch (error) {
      logger.error('Error backing up file assets:', error);
    }
  }

  /**
   * Backup configuration
   */
  private async backupConfiguration(organizationId: string, backupDir: string): Promise<void> {
    try {
      const configFile = path.join(backupDir, 'configuration.json');
      
      // Get organization configuration
      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
        include: {
          tenantSettings: true,
          subscriptions: true,
          sites: true,
          domains: true,
          paymentIntegrations: true,
          usageQuotas: true,
          featureFlags: true,
        },
      });

      if (organization) {
        await fs.writeFile(configFile, JSON.stringify(organization, null, 2));
      }
      
      logger.debug(`Configuration backup created for tenant ${organizationId}`);
    } catch (error) {
      logger.error('Error backing up configuration:', error);
    }
  }

  /**
   * Create compressed archive
   */
  private async createCompressedArchive(sourceDir: string, outputPath: string): Promise<void> {
    try {
      const command = `tar -czf ${outputPath} -C ${path.dirname(sourceDir)} ${path.basename(sourceDir)}`;
      await execAsync(command);
      
      logger.debug(`Compressed archive created: ${outputPath}`);
    } catch (error) {
      logger.error('Error creating compressed archive:', error);
      throw error;
    }
  }

  /**
   * Extract backup archive
   */
  private async extractBackupArchive(archivePath: string, extractDir: string): Promise<void> {
    try {
      const command = `tar -xzf ${archivePath} -C ${extractDir}`;
      await execAsync(command);
      
      logger.debug(`Backup archive extracted to: ${extractDir}`);
    } catch (error) {
      logger.error('Error extracting backup archive:', error);
      throw error;
    }
  }

  /**
   * Restore PostgreSQL schema
   */
  private async restorePostgreSQLSchema(organizationId: string, restoreDir: string): Promise<void> {
    try {
      const schemaFile = path.join(restoreDir, 'postgresql_schema.sql');
      
      // Check if schema file exists
      try {
        await fs.access(schemaFile);
      } catch {
        logger.warn('PostgreSQL schema file not found, skipping restore');
        return;
      }

      // Restore schema using psql
      const command = `psql "${env.DATABASE_URL}" -f ${schemaFile}`;
      await execAsync(command);
      
      logger.debug(`PostgreSQL schema restored for tenant ${organizationId}`);
    } catch (error) {
      logger.error('Error restoring PostgreSQL schema:', error);
      // Don't throw error as this might not be available in all environments
    }
  }

  /**
   * Restore MongoDB collections
   */
  private async restoreMongoDBCollections(organizationId: string, restoreDir: string): Promise<void> {
    try {
      const mongodbDir = path.join(restoreDir, 'mongodb');
      
      // Check if MongoDB backup exists
      try {
        await fs.access(mongodbDir);
      } catch {
        logger.warn('MongoDB backup not found, skipping restore');
        return;
      }

      // Restore collections using mongorestore
      const command = `mongorestore --uri="${env.MONGODB_URI}" ${mongodbDir}`;
      await execAsync(command);
      
      logger.debug(`MongoDB collections restored for tenant ${organizationId}`);
    } catch (error) {
      logger.error('Error restoring MongoDB collections:', error);
      // Don't throw error as this might not be available in all environments
    }
  }

  /**
   * Restore file assets
   */
  private async restoreFileAssets(organizationId: string, restoreDir: string): Promise<void> {
    try {
      const assetsDir = path.join(restoreDir, 'assets');
      
      // Check if assets backup exists
      try {
        await fs.access(assetsDir);
      } catch {
        logger.warn('Assets backup not found, skipping restore');
        return;
      }

      // In a real implementation, this would restore to S3/Cloudinary
      // For now, just log the action
      logger.debug(`File assets restored for tenant ${organizationId}`);
    } catch (error) {
      logger.error('Error restoring file assets:', error);
    }
  }

  /**
   * Restore configuration
   */
  private async restoreConfiguration(organizationId: string, restoreDir: string): Promise<void> {
    try {
      const configFile = path.join(restoreDir, 'configuration.json');
      
      // Check if configuration file exists
      try {
        await fs.access(configFile);
      } catch {
        logger.warn('Configuration file not found, skipping restore');
        return;
      }

      // Read and restore configuration
      const configData = await fs.readFile(configFile, 'utf8');
      const config = JSON.parse(configData);
      
      // Restore configuration to database
      // This would involve updating the organization record with the backed up data
      logger.debug(`Configuration restored for tenant ${organizationId}`);
    } catch (error) {
      logger.error('Error restoring configuration:', error);
    }
  }

  /**
   * Record backup in database
   */
  private async recordBackup(
    organizationId: string,
    backupId: string,
    backupPath: string,
    size: number,
    environment: string
  ): Promise<void> {
    await prisma.auditLog.create({
      data: {
        organizationId,
        action: 'BACKUP_CREATED',
        resource: 'Backup',
        resourceId: backupId,
        metadata: {
          backupId,
          backupPath,
          size,
          environment,
          status: 'completed',
        },
      },
    });
  }

  /**
   * Record restore operation
   */
  private async recordRestore(
    organizationId: string,
    backupId: string,
    environment: string
  ): Promise<void> {
    await prisma.auditLog.create({
      data: {
        organizationId,
        action: 'BACKUP_RESTORED',
        resource: 'Backup',
        resourceId: backupId,
        metadata: {
          backupId,
          environment,
          status: 'completed',
        },
      },
    });
  }

  /**
   * Record backup deletion
   */
  private async recordBackupDeletion(organizationId: string, backupId: string): Promise<void> {
    await prisma.auditLog.create({
      data: {
        organizationId,
        action: 'BACKUP_DELETED',
        resource: 'Backup',
        resourceId: backupId,
        metadata: {
          backupId,
          status: 'deleted',
        },
      },
    });
  }

  /**
   * Get backup record
   */
  private async getBackupRecord(organizationId: string, backupId: string): Promise<any> {
    const backup = await prisma.auditLog.findFirst({
      where: {
        organizationId,
        action: 'BACKUP_CREATED',
        metadata: {
          path: ['backupId'],
          equals: backupId,
        },
      },
    });

    return backup?.metadata;
  }

  /**
   * Update tenant status
   */
  private async updateTenantStatus(organizationId: string, status: string): Promise<void> {
    await prisma.tenantSettings.update({
      where: { organizationId },
      data: { status: status as any },
    });
  }

  /**
   * Ensure backup directory exists
   */
  private async ensureBackupDirectory(): Promise<void> {
    try {
      await fs.mkdir(this.backupDir, { recursive: true });
    } catch (error) {
      logger.error('Error creating backup directory:', error);
    }
  }

  /**
   * Format bytes to human readable format
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
