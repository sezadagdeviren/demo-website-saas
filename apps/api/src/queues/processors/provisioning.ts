import { logger } from '../../utils/logger';
import { ProvisioningService } from '../../services/provisioningService';

export async function processTenantProvisioning(data: any) {
    const { tenantId, userId, planId, email, templateType } = data;
    const provisioningService = new ProvisioningService();
    try {
        const result = await provisioningService.provisionTenant({
            tenantId, userId, planId, email, templateType: templateType || 'e-commerce',
        });
        logger.info(`Tenant provisioning completed for ${tenantId}`, { userId, deploymentUrl: result.deploymentUrl });
    } catch (error) {
        logger.error(`Tenant provisioning failed for ${tenantId}:`, error);
        throw error;
    }
}

export async function processTenantOffboarding(data: any) {
    const { tenantId, userId, reason } = data;
    logger.info(`Tenant offboarding for ${tenantId}`, { userId, reason });
}
