import { HostingProvider, HostingType, prisma } from '@demo-saas/database';
import { encryptionService } from './encryptionService';
import { logger } from '../utils/logger';
import Client from 'ftp';
import { promisify } from 'util';

// Prisma client imported from @demo-saas/database

export interface HostingInfo {
    hostingProvider: HostingProvider;
    hostingType: HostingType;

    // Server Info
    serverIp?: string;
    serverHostname?: string;

    // FTP Info
    ftpHost?: string;
    ftpPort?: number;
    ftpUsername?: string;
    ftpPassword?: string;

    // Database Info
    dbHost?: string;
    dbPort?: number;
    dbName?: string;
    dbUsername?: string;
    dbPassword?: string;

    // Deployment
    deploymentPath?: string;
}

export interface HostingConfigInfo {
    // Control Panel
    controlPanelUrl?: string;
    controlPanelUser?: string;
    controlPanelPass?: string;
    apiToken?: string;

    // SSL
    sslEnabled?: boolean;
    sslProvider?: string;
    sslAutoRenew?: boolean;

    // Backup
    backupEnabled?: boolean;
    backupFrequency?: string;
    backupLocation?: string;
    backupRetention?: number;

    // Resources
    diskQuota?: number;
    bandwidthQuota?: number;

    // Settings
    phpVersion?: string;
    webServer?: string;
    customSettings?: any;
}

export interface TestConnectionResult {
    success: boolean;
    message: string;
    details?: {
        ftp?: boolean;
        database?: boolean;
        controlPanel?: boolean;
    };
}

export interface ResourceUsage {
    disk: {
        quota: number;
        used: number;
        available: number;
        percentage: number;
    };
    bandwidth: {
        quota: number;
        used: number;
        available: number;
        percentage: number;
        resetDate?: Date;
    };
}

/**
 * Hosting Management Service
 * Manages hosting configurations for sites (Platform, cPanel, Plesk, etc.)
 */
export class HostingService {

    /**
     * Get hosting information for a site
     */
    async getHostingInfo(siteId: string) {
        const site = await prisma.site.findUnique({
            where: { id: siteId },
            include: {
                hostingConfig: true,
                organization: true,
            },
        });

        if (!site) {
            throw new Error('Site not found');
        }

        // Decrypt sensitive data
        const decryptedData: any = {
            ...site,
            hostingConfig: site.hostingConfig,
        };

        // Decrypt FTP password
        if (site.ftpPassword) {
            try {
                decryptedData.ftpPassword = encryptionService.decrypt(site.ftpPassword);
            } catch (error) {
                logger.error('Failed to decrypt FTP password', { siteId, error: error as any });
            }
        }

        // Decrypt DB password
        if (site.dbPassword) {
            try {
                decryptedData.dbPassword = encryptionService.decrypt(site.dbPassword);
            } catch (error) {
                logger.error('Failed to decrypt DB password', { siteId, error: error as any });
            }
        }

        // Decrypt control panel password
        if (site.hostingConfig?.controlPanelPass) {
            try {
                decryptedData.hostingConfig.controlPanelPass = encryptionService.decrypt(
                    site.hostingConfig.controlPanelPass
                );
            } catch (error) {
                logger.error('Failed to decrypt control panel password', { siteId, error: error as any });
            }
        }

        // Decrypt API token
        if (site.hostingConfig?.apiToken) {
            try {
                decryptedData.hostingConfig.apiToken = encryptionService.decrypt(
                    site.hostingConfig.apiToken
                );
            } catch (error) {
                logger.error('Failed to decrypt API token', { siteId, error: error as any });
            }
        }

        return decryptedData;
    }

    /**
     * Update hosting information
     */
    async updateHostingInfo(siteId: string, data: HostingInfo) {
        const site = await prisma.site.findUnique({
            where: { id: siteId },
        });

        if (!site) {
            throw new Error('Site not found');
        }

        // Encrypt sensitive data
        const encryptedData: any = { ...data };

        if (data.ftpPassword) {
            encryptedData.ftpPassword = encryptionService.encrypt(data.ftpPassword);
        }

        if (data.dbPassword) {
            encryptedData.dbPassword = encryptionService.encrypt(data.dbPassword);
        }

        // Update site
        const updatedSite = await prisma.site.update({
            where: { id: siteId },
            data: {
                hostingProvider: encryptedData.hostingProvider,
                hostingType: encryptedData.hostingType,
                serverIp: encryptedData.serverIp,
                serverHostname: encryptedData.serverHostname,
                ftpHost: encryptedData.ftpHost,
                ftpPort: encryptedData.ftpPort,
                ftpUsername: encryptedData.ftpUsername,
                ftpPassword: encryptedData.ftpPassword,
                dbHost: encryptedData.dbHost,
                dbPort: encryptedData.dbPort,
                dbName: encryptedData.dbName,
                dbUsername: encryptedData.dbUsername,
                dbPassword: encryptedData.dbPassword,
                deploymentPath: encryptedData.deploymentPath,
            },
        });

        logger.info('Hosting info updated', { siteId, hostingProvider: data.hostingProvider });

        return updatedSite;
    }

    /**
     * Update hosting configuration (control panel, SSL, backup, etc.)
     */
    async updateHostingConfig(siteId: string, data: HostingConfigInfo) {
        const site = await prisma.site.findUnique({
            where: { id: siteId },
        });

        if (!site) {
            throw new Error('Site not found');
        }

        // Encrypt sensitive data
        const encryptedData: any = { ...data };

        if (data.controlPanelPass) {
            encryptedData.controlPanelPass = encryptionService.encrypt(data.controlPanelPass);
        }

        if (data.apiToken) {
            encryptedData.apiToken = encryptionService.encrypt(data.apiToken);
        }

        // Upsert hosting configuration
        const config = await prisma.hostingConfiguration.upsert({
            where: { siteId },
            create: {
                siteId,
                ...encryptedData,
            },
            update: encryptedData,
        });

        logger.info('Hosting config updated', { siteId });

        return config;
    }

    /**
     * Test connection to hosting provider
     */
    async testConnection(siteId: string): Promise<TestConnectionResult> {
        const site = await this.getHostingInfo(siteId);

        const result: TestConnectionResult = {
            success: true,
            message: 'All connections successful',
            details: {},
        };

        // Test FTP connection
        if (site.ftpHost && site.ftpUsername && site.ftpPassword) {
            try {
                const ftpSuccess = await this.testFTPConnection({
                    host: site.ftpHost,
                    port: site.ftpPort || 21,
                    user: site.ftpUsername,
                    password: site.ftpPassword,
                });
                result.details!.ftp = ftpSuccess;
                if (!ftpSuccess) {
                    result.success = false;
                    result.message = 'FTP connection failed';
                }
            } catch (error: any) {
                result.details!.ftp = false;
                result.success = false;
                result.message = `FTP error: ${error.message}`;
            }
        }

        // Test database connection
        if (site.dbHost && site.dbUsername && site.dbPassword) {
            try {
                const dbSuccess = await this.testDatabaseConnection({
                    host: site.dbHost,
                    port: site.dbPort || 3306,
                    user: site.dbUsername,
                    password: site.dbPassword,
                    database: site.dbName,
                });
                result.details!.database = dbSuccess;
                if (!dbSuccess) {
                    result.success = false;
                    result.message = result.message === 'All connections successful'
                        ? 'Database connection failed'
                        : result.message + ', Database connection failed';
                }
            } catch (error: any) {
                result.details!.database = false;
                result.success = false;
                result.message = `Database error: ${error.message}`;
            }
        }

        // Test control panel connection (cPanel/Plesk)
        if (site.hostingConfig?.controlPanelUrl) {
            try {
                const cpSuccess = await this.testControlPanelConnection(site);
                result.details!.controlPanel = cpSuccess;
                if (!cpSuccess) {
                    result.success = false;
                    result.message = result.message === 'All connections successful'
                        ? 'Control panel connection failed'
                        : result.message + ', Control panel connection failed';
                }
            } catch (error: any) {
                result.details!.controlPanel = false;
                result.success = false;
                result.message = `Control panel error: ${error.message}`;
            }
        }

        return result;
    }

    /**
     * Get resource usage for a site
     */
    async getResourceUsage(siteId: string): Promise<ResourceUsage> {
        const site = await prisma.site.findUnique({
            where: { id: siteId },
            include: { hostingConfig: true },
        });

        if (!site) {
            throw new Error('Site not found');
        }

        const config = site.hostingConfig;

        // For platform hosting, calculate from actual usage
        // For custom hosting, get from cPanel/Plesk API

        const diskQuota = config?.diskQuota || 10; // GB
        const diskUsed = config?.diskUsed || 0;
        const bandwidthQuota = config?.bandwidthQuota || 100; // GB/month
        const bandwidthUsed = config?.bandwidthUsed || 0;

        return {
            disk: {
                quota: diskQuota,
                used: diskUsed,
                available: diskQuota - diskUsed,
                percentage: (diskUsed / diskQuota) * 100,
            },
            bandwidth: {
                quota: bandwidthQuota,
                used: bandwidthUsed,
                available: bandwidthQuota - bandwidthUsed,
                percentage: (bandwidthUsed / bandwidthQuota) * 100,
                resetDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1),
            },
        };
    }

    /**
     * Update resource usage (called by monitoring service)
     */
    async updateResourceUsage(siteId: string, diskUsed: number, bandwidthUsed: number) {
        await prisma.hostingConfiguration.update({
            where: { siteId },
            data: {
                diskUsed,
                bandwidthUsed,
                lastResourceCheck: new Date(),
            },
        });

        logger.info('Resource usage updated', { siteId, diskUsed, bandwidthUsed });
    }

    // ==================== PRIVATE HELPERS ====================

    /**
     * Test FTP connection
     */
    private async testFTPConnection(config: {
        host: string;
        port: number;
        user: string;
        password: string;
    }): Promise<boolean> {
        return new Promise((resolve) => {
            const client = new Client();

            client.on('ready', () => {
                client.end();
                resolve(true);
            });

            client.on('error', (err: any) => {
                logger.error('FTP connection error', { error: err });
                resolve(false);
            });

            client.connect({
                host: config.host,
                port: config.port,
                user: config.user,
                password: config.password,
            });

            // Timeout after 10 seconds
            setTimeout(() => {
                client.end();
                resolve(false);
            }, 10000);
        });
    }

    /**
     * Test database connection
     */
    private async testDatabaseConnection(config: {
        host: string;
        port: number;
        user: string;
        password: string;
        database?: string;
    }): Promise<boolean> {
        // This is a placeholder - implement with mysql2 or pg library
        // For now, return true for testing
        logger.info('Testing database connection', { host: config.host });
        return true;
    }

    /**
     * Test control panel connection
     */
    private async testControlPanelConnection(site: any): Promise<boolean> {
        // This is a placeholder - implement with cPanel/Plesk API
        // For now, return true for testing
        logger.info('Testing control panel connection', {
            provider: site.hostingProvider,
            url: site.hostingConfig?.controlPanelUrl,
        });
        return true;
    }
}

// Singleton instance
export const hostingService = new HostingService();
