import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { hostingService } from '../services/hostingService';
import { authenticate } from '../middleware/authMiddleware';
import { requireSuperAdmin } from '../middleware/authMiddleware';
import { logger } from '../utils/logger';

const router = Router();

// Validation schemas
const updateHostingInfoSchema = z.object({
    hostingProvider: z.enum(['PLATFORM', 'CPANEL', 'PLESK', 'DIRECTADMIN', 'CUSTOM']),
    hostingType: z.enum(['SHARED', 'DEDICATED', 'CUSTOM']),
    serverIp: z.string().optional(),
    serverHostname: z.string().optional(),
    ftpHost: z.string().optional(),
    ftpPort: z.number().optional(),
    ftpUsername: z.string().optional(),
    ftpPassword: z.string().optional(),
    dbHost: z.string().optional(),
    dbPort: z.number().optional(),
    dbName: z.string().optional(),
    dbUsername: z.string().optional(),
    dbPassword: z.string().optional(),
    deploymentPath: z.string().optional(),
});

const updateHostingConfigSchema = z.object({
    controlPanelUrl: z.string().url().optional(),
    controlPanelUser: z.string().optional(),
    controlPanelPass: z.string().optional(),
    apiToken: z.string().optional(),
    sslEnabled: z.boolean().optional(),
    sslProvider: z.string().optional(),
    sslAutoRenew: z.boolean().optional(),
    backupEnabled: z.boolean().optional(),
    backupFrequency: z.enum(['daily', 'weekly', 'monthly']).optional(),
    backupLocation: z.string().optional(),
    backupRetention: z.number().optional(),
    diskQuota: z.number().optional(),
    bandwidthQuota: z.number().optional(),
    phpVersion: z.string().optional(),
    webServer: z.string().optional(),
    customSettings: z.any().optional(),
});

/**
 * @route   GET /api/v1/admin/sites/:id/hosting
 * @desc    Get hosting information for a site
 * @access  Super Admin
 */
router.get('/:id/hosting', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const hostingInfo = await hostingService.getHostingInfo(id);

        res.json({
            status: 'success',
            data: hostingInfo,
        });
    } catch (error: any) {
        logger.error('Get hosting info error:', error);

        res.status(500).json({
            status: 'error',
            message: error.message || 'Failed to get hosting information',
        });
    }
});

/**
 * @route   PUT /api/v1/admin/sites/:id/hosting
 * @desc    Update hosting information
 * @access  Super Admin
 */
router.put('/:id/hosting', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const validated = updateHostingInfoSchema.parse(req.body);

        const updatedSite = await hostingService.updateHostingInfo(id, validated);

        res.json({
            status: 'success',
            message: 'Hosting information updated successfully',
            data: updatedSite,
        });
    } catch (error: any) {
        logger.error('Update hosting info error:', error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation error',
                errors: error.errors,
            });
        }

        res.status(500).json({
            status: 'error',
            message: error.message || 'Failed to update hosting information',
        });
    }
});

/**
 * @route   PUT /api/v1/admin/sites/:id/hosting/config
 * @desc    Update hosting configuration (control panel, SSL, backup, etc.)
 * @access  Super Admin
 */
router.put('/:id/hosting/config', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const validated = updateHostingConfigSchema.parse(req.body);

        const config = await hostingService.updateHostingConfig(id, validated);

        res.json({
            status: 'success',
            message: 'Hosting configuration updated successfully',
            data: config,
        });
    } catch (error: any) {
        logger.error('Update hosting config error:', error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation error',
                errors: error.errors,
            });
        }

        res.status(500).json({
            status: 'error',
            message: error.message || 'Failed to update hosting configuration',
        });
    }
});

/**
 * @route   POST /api/v1/admin/sites/:id/hosting/test-connection
 * @desc    Test connection to hosting provider
 * @access  Super Admin
 */
router.post('/:id/hosting/test-connection', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const result = await hostingService.testConnection(id);

        res.json({
            status: result.success ? 'success' : 'error',
            message: result.message,
            data: result.details,
        });
    } catch (error: any) {
        logger.error('Test connection error:', error);

        res.status(500).json({
            status: 'error',
            message: error.message || 'Failed to test connection',
        });
    }
});

/**
 * @route   GET /api/v1/admin/sites/:id/hosting/resources
 * @desc    Get resource usage for a site
 * @access  Super Admin
 */
router.get('/:id/hosting/resources', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const resources = await hostingService.getResourceUsage(id);

        res.json({
            status: 'success',
            data: resources,
        });
    } catch (error: any) {
        logger.error('Get resources error:', error);

        res.status(500).json({
            status: 'error',
            message: error.message || 'Failed to get resource usage',
        });
    }
});

/**
 * @route   POST /api/v1/admin/sites/:id/hosting/deploy
 * @desc    Deploy site to hosting
 * @access  Super Admin
 */
router.post('/:id/hosting/deploy', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // TODO: Implement deployment logic
        // This will use provisioningService or a new deploymentService

        res.json({
            status: 'success',
            message: 'Deployment started. You will receive a notification when complete.',
            data: {
                deploymentId: 'temp-deployment-id',
                status: 'PENDING',
            },
        });
    } catch (error: any) {
        logger.error('Deploy site error:', error);

        res.status(500).json({
            status: 'error',
            message: error.message || 'Failed to start deployment',
        });
    }
});

/**
 * @route   POST /api/v1/admin/sites/:id/hosting/backup
 * @desc    Create a backup of the site
 * @access  Super Admin
 */
router.post('/:id/hosting/backup', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // TODO: Implement backup logic
        // This will use backupService

        res.json({
            status: 'success',
            message: 'Backup started. You will receive a notification when complete.',
            data: {
                backupId: 'temp-backup-id',
                status: 'PENDING',
            },
        });
    } catch (error: any) {
        logger.error('Create backup error:', error);

        res.status(500).json({
            status: 'error',
            message: error.message || 'Failed to create backup',
        });
    }
});

/**
 * @route   GET /api/v1/admin/sites/:id/hosting/backups
 * @desc    List all backups for a site
 * @access  Super Admin
 */
router.get('/:id/hosting/backups', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // TODO: Implement backup listing
        // For now, return mock data

        res.json({
            status: 'success',
            data: {
                backups: [
                    {
                        id: 'backup-1',
                        createdAt: new Date(),
                        size: 1024, // MB
                        type: 'automatic',
                        status: 'completed',
                    },
                ],
            },
        });
    } catch (error: any) {
        logger.error('List backups error:', error);

        res.status(500).json({
            status: 'error',
            message: error.message || 'Failed to list backups',
        });
    }
});

/**
 * @route   GET /api/v1/admin/hosting/providers
 * @desc    Get list of supported hosting providers
 * @access  Super Admin
 */
router.get('/providers', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const providers = [
            {
                id: 'PLATFORM',
                name: 'Platform Hosting',
                description: 'Managed hosting by our platform',
                features: ['Auto SSL', 'Daily Backups', 'CDN', 'DDoS Protection'],
                pricing: 'Included in plan',
            },
            {
                id: 'CPANEL',
                name: 'cPanel',
                description: 'Bring your own cPanel hosting',
                features: ['Full Control', 'Custom Configuration', 'Your Infrastructure'],
                pricing: 'Your hosting cost',
            },
            {
                id: 'PLESK',
                name: 'Plesk',
                description: 'Bring your own Plesk hosting',
                features: ['Full Control', 'Custom Configuration', 'Your Infrastructure'],
                pricing: 'Your hosting cost',
            },
            {
                id: 'DIRECTADMIN',
                name: 'DirectAdmin',
                description: 'Bring your own DirectAdmin hosting',
                features: ['Full Control', 'Custom Configuration', 'Your Infrastructure'],
                pricing: 'Your hosting cost',
            },
            {
                id: 'CUSTOM',
                name: 'Custom Hosting',
                description: 'Any other hosting provider',
                features: ['FTP/SFTP Upload', 'Manual Configuration'],
                pricing: 'Your hosting cost',
            },
        ];

        res.json({
            status: 'success',
            data: providers,
        });
    } catch (error: any) {
        logger.error('Get providers error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to get hosting providers',
        });
    }
});

export default router;
