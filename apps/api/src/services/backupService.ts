import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import fs from 'fs/promises';
import path from 'path';
import { BackupHelper } from './backupHelper';

export class BackupService {
  private readonly backupDir = path.join(process.cwd(), 'backups');
  private readonly retention = { DEMO: 7, PRODUCTION: 30 };

  constructor() { this.ensureDir(); }

  async createTenantBackup(userId: string, env: 'DEMO' | 'PRODUCTION' = 'DEMO') {
    const log = tenantLogger(userId);
    try {
      const id = `backup_${userId}_${Date.now()}`;
      const out = path.join(this.backupDir, `${id}.tar.gz`);
      const temp = path.join(this.backupDir, userId);
      await fs.mkdir(temp, { recursive: true });

      const schema = `tenant_user_${userId.replace(/-/g, '_')}`;
      await BackupHelper.backupPostgres(schema, temp);
      await BackupHelper.backupMongo(userId, temp);
      await BackupHelper.backupAssets(userId, temp);

      const user = await prisma.user.findUnique({ where: { id: userId }, include: { tenantSettings: true, subscriptions: true, sites: true } });
      if (user) await fs.writeFile(path.join(temp, 'config.json'), JSON.stringify(user, null, 2));

      await BackupHelper.compress(temp, out);
      await fs.rm(temp, { recursive: true, force: true });

      const stats = await fs.stat(out);
      await this.record(userId, id, out, stats.size, env);
      log.info(`Backup created: ${id}`);
      return { id, out, size: stats.size };
    } catch (e) {
      log.error('Backup failed:', e);
      throw new AppError('Backup failed', 500);
    }
  }

  async restoreTenantFromBackup(userId: string, backupId: string) {
    const log = tenantLogger(userId);
    try {
      const logEntry = await prisma.auditLog.findFirst({ where: { userId, action: 'BACKUP_CREATED', metadata: { path: ['backupId'], equals: backupId } } });
      const metadata = logEntry?.metadata as any;
      if (!metadata) throw new AppError('Backup not found', 404);

      const restoreDir = path.join(this.backupDir, `restore_${userId}_${Date.now()}`);
      await fs.mkdir(restoreDir, { recursive: true });
      await BackupHelper.extract(metadata.backupPath, restoreDir);

      await BackupHelper.restorePostgres(path.join(restoreDir, 'postgresql_schema.sql'));
      await BackupHelper.restoreMongo(path.join(restoreDir, 'mongodb'));

      await prisma.tenantSettings.update({ where: { userId }, data: { status: 'ACTIVE' } });
      await prisma.auditLog.create({ data: { userId, action: 'BACKUP_RESTORED', resource: 'Backup', resourceId: backupId, metadata: { status: 'completed' } } });

      await fs.rm(restoreDir, { recursive: true, force: true });
      log.info(`Restore complete: ${backupId}`);
    } catch (e) {
      log.error('Restore failed:', e);
      throw new AppError('Restore failed', 500);
    }
  }

  async listTenantBackups(userId: string) {
    const logs = await prisma.auditLog.findMany({ where: { userId, action: 'BACKUP_CREATED' }, orderBy: { createdAt: 'desc' }, take: 50 });
    return logs.map(l => ({ ... (l.metadata as any), createdAt: l.createdAt }));
  }

  async createScheduledBackups() {
    const users = await prisma.user.findMany({ where: { tenantSettings: { status: 'ACTIVE' } } });
    for (const u of users) {
      try { await this.createTenantBackup(u.id); }
      catch (e) { logger.error(`Scheduled backup failed for ${u.email}`, e); }
    }
  }

  private async record(userId: string, id: string, path: string, size: number, env: string) {
    await prisma.auditLog.create({ data: { userId, action: 'BACKUP_CREATED', resource: 'Backup', resourceId: id, metadata: { backupId: id, backupPath: path, size, environment: env, status: 'completed' } } });
  }

  private async ensureDir() { await fs.mkdir(this.backupDir, { recursive: true }).catch(() => { }); }
}
