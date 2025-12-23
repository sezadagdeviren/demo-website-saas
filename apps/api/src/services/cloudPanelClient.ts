import { exec } from 'child_process';
import { promisify } from 'util';
import { logger } from '../utils/logger';

const execAsync = promisify(exec);

export interface CloudPanelSiteOptions {
    domain: string;
    phpVersion?: string;
    vhostTemplate?: string;
    appPort?: number; // For reverse proxy
}

export class CloudPanelClient {
    /**
     * Create a reverse proxy site using clpctl
     * clpctl site:add:php --domain=domain.com --php-version=8.2 --vhost-template=nextjs
     * Note: We might need to adjust the command based on the specific CloudPanel version and proxy needs.
     */
    async createReverseProxySite(options: CloudPanelSiteOptions): Promise<boolean> {
        const { domain, phpVersion = '8.2', vhostTemplate = 'Generic Reverse Proxy', appPort = 3000 } = options;

        try {
            logger.info(`[CloudPanel] Creating reverse proxy site for ${domain} pointing to port ${appPort}`);

            // Command to add a site
            // Adjusting to common CloudPanel CLI usage. clpctl site:add:reverse-proxy is often used in newer versions
            // or we use site:add:php and then modify the vhost.
            const command = `sudo clpctl site:add:reverse-proxy --domain=${domain} --reverse-proxy-url=http://127.0.0.1:${appPort}`;

            const { stdout, stderr } = await execAsync(command);

            if (stderr && !stderr.includes('success')) {
                logger.warn(`[CloudPanel] createReverseProxySite stderr: ${stderr}`);
            }

            logger.info(`[CloudPanel] Site created: ${stdout}`);
            return true;
        } catch (error: any) {
            logger.error(`[CloudPanel] Failed to create site ${domain}:`, error);
            // If it already exists, it might be fine
            if (error.message?.includes('already exists')) {
                return true;
            }
            throw error;
        }
    }

    /**
     * Install Let's Encrypt SSL for a site
     */
    async installSSL(domain: string): Promise<boolean> {
        try {
            logger.info(`[CloudPanel] Installing SSL for ${domain}`);
            const command = `sudo clpctl lets-encrypt:install:certificate --domain=${domain}`;

            const { stdout, stderr } = await execAsync(command);

            if (stderr && !stderr.includes('success')) {
                logger.warn(`[CloudPanel] installSSL stderr: ${stderr}`);
            }

            logger.info(`[CloudPanel] SSL installed: ${stdout}`);
            return true;
        } catch (error: any) {
            logger.error(`[CloudPanel] Failed to install SSL for ${domain}:`, error);
            // Non-blocking error usually, DNS might not have propagated yet
            return false;
        }
    }

    /**
     * Delete a site
     */
    async deleteSite(domain: string): Promise<boolean> {
        try {
            logger.info(`[CloudPanel] Deleting site ${domain}`);
            const command = `sudo clpctl site:delete --domain=${domain}`;

            const { stdout, stderr } = await execAsync(command);
            logger.info(`[CloudPanel] Site deleted: ${stdout}`);
            return true;
        } catch (error: any) {
            logger.error(`[CloudPanel] Failed to delete site ${domain}:`, error);
            return false;
        }
    }
}

export const cloudPanelClient = new CloudPanelClient();
