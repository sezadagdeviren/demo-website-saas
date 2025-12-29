import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import { env } from '@demo-saas/config';
import { logger } from '../utils/logger';

const execAsync = promisify(exec);

export class BackupHelper {
    static async backupPostgres(schemaName: string, backupDir: string) {
        const file = path.join(backupDir, 'postgresql_schema.sql');
        // Use psql URL directly for pg_dump if possible, or parse safely
        await execAsync(`pg_dump "${env.DATABASE_URL}" -n ${schemaName} -f ${file}`);
    }

    static async backupMongo(userId: string, backupDir: string) {
        const prefix = `content_${userId.replace(/-/g, '_')}`;
        // For collection isolation, we might want to dump specific collections or the whole db and filter
        // Since we use a shared database, we'll dump with a filter if supported or dump the collections we know
        const dbName = env.MONGODB_URI.split('/').pop()?.split('?')[0] || 'demo_saas';
        await execAsync(`mongodump --uri="${env.MONGODB_URI}" --db=${dbName} --collection="${prefix}_*" --out=${backupDir}/mongodb`);
    }

    static async backupAssets(userId: string, backupDir: string) {
        const assetsDir = path.join(backupDir, 'assets');
        await fs.mkdir(assetsDir, { recursive: true });
        await fs.writeFile(path.join(assetsDir, 'info.txt'), `Assets for ${userId}`);
    }

    static async compress(source: string, output: string) {
        await execAsync(`tar -czf ${output} -C ${path.dirname(source)} ${path.basename(source)}`);
    }

    static async extract(archive: string, target: string) {
        await execAsync(`tar -xzf ${archive} -C ${target}`);
    }

    static async restorePostgres(file: string) {
        await execAsync(`psql "${env.DATABASE_URL}" -f ${file}`);
    }

    static async restoreMongo(dir: string) {
        await execAsync(`mongorestore --uri="${env.MONGODB_URI}" ${dir}`);
    }
}
