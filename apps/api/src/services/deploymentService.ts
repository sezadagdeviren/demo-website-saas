import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';
import { env } from '@demo-saas/config';
import { AppError } from '../middleware/errorHandler';
import { tenantLogger } from '../utils/logger';

const execAsync = promisify(exec);

export class DeploymentService {
    private readonly templatesDir = path.join(process.cwd(), 'templates');
    private readonly tempDir = path.join(process.cwd(), 'temp');

    async cloneTemplate(tenantId: string, templateType: string): Promise<string> {
        const log = tenantLogger(tenantId);
        const templatePath = path.join(this.templatesDir, templateType);
        const tenantPath = path.join(this.tempDir, `tenant-${tenantId}`);

        try {
            await fs.mkdir(this.tempDir, { recursive: true });
            await execAsync(`cp -r "${templatePath}" "${tenantPath}"`);

            const packageJsonPath = path.join(tenantPath, 'package.json');
            const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
            packageJson.name = `@demo-saas/tenant-${tenantId}`;
            packageJson.version = '1.0.0';
            await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));

            return tenantPath;
        } catch (error) {
            log.error(`Failed to clone template:`, error as any);
            throw new AppError('Failed to clone template', 500);
        }
    }

    async configureTemplate(sitePath: string, tenantId: string, userId: string) {
        try {
            const envContent = `TENANT_ID=${tenantId}\nUSER_ID=${userId}\nNEXT_PUBLIC_TENANT_ID=${tenantId}\nNEXT_PUBLIC_API_URL=${env.API_URL}\nNEXT_PUBLIC_APP_URL=${env.APP_URL}\n`;
            await fs.writeFile(path.join(sitePath, '.env.local'), envContent);

            const nextConfigPath = path.join(sitePath, 'next.config.js');
            const nextConfig = await fs.readFile(nextConfigPath, 'utf8');
            const updatedConfig = nextConfig.replace(/module\.exports = \{/, `module.exports = { env: { TENANT_ID: '${tenantId}', USER_ID: '${userId}' },`);
            await fs.writeFile(nextConfigPath, updatedConfig);

            await execAsync(`cd "${sitePath}" && npm install`);
        } catch (error) {
            throw new AppError('Failed to configure template', 500);
        }
    }

    async deployToVercel(sitePath: string, tenantId: string): Promise<string> {
        try {
            await execAsync(`cd "${sitePath}" && npm run build`);
            const { stdout } = await execAsync(`cd "${sitePath}" && vercel --prod --yes --name tenant-${tenantId}`);
            const urlMatch = stdout.match(/https:\/\/[^\s]+/);
            return urlMatch ? urlMatch[0] : `https://tenant-${tenantId}.vercel.app`;
        } catch (error) {
            return `https://tenant-${tenantId}.vercel.app`;
        }
    }
}
