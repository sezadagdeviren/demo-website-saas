import { Response } from 'express';
import { prisma } from '@demo-saas/database';
import { auditLoggingService } from '../../services/auditLoggingService';
import { AuthenticatedRequest } from '../../middleware/authMiddleware';


export const getSettings = async (req: AuthenticatedRequest, res: Response) => {
    try {
        let settings = await prisma.globalSetting.findFirst();

        if (!settings) {
            settings = await prisma.globalSetting.create({
                data: {
                    platformName: 'DemoSaaS Platform',
                    maintenanceMode: false,
                    supportEmail: 'support@demosaas.local',
                }
            });
        }

        res.json({
            status: 'success',
            data: settings
        });
    } catch (error) {
        console.error('Error fetching admin settings:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch settings' });
    }
};

export const updateSettings = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { platformName, supportEmail, maintenanceMode, smtpSettings, contactSettings } = req.body;

        const settings = await prisma.globalSetting.findFirst();

        const updatedSettings = await prisma.globalSetting.upsert({
            where: { id: settings?.id || 'new' },
            create: {
                platformName,
                supportEmail,
                maintenanceMode,
                smtpSettings,
                contactSettings
            },
            update: {
                platformName,
                supportEmail,
                maintenanceMode,
                smtpSettings,
                contactSettings
            }
        });

        await auditLoggingService.logEvent({
            userId: req.userId!,
            action: 'SETTINGS_UPDATED',
            resource: 'GlobalSetting',
            metadata: { updatedFields: Object.keys(req.body) }
        });

        res.json({
            status: 'success',
            data: updatedSettings
        });
    } catch (error) {
        console.error('Error updating admin settings:', error);
        res.status(500).json({ status: 'error', message: 'Failed to update settings' });
    }
};
