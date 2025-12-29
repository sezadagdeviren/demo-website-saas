import { Request, Response } from 'express';
import { provisioningService } from '../services/provisioningService';

export const handlePurchaseSuccess = async (req: Request, res: Response) => {
    const { userId, templateId, siteName, paymentId } = req.body;

    try {
        // 1. Ödeme Kontrolü (Simüle edilmiş - paymentId doğrulanmalı)
        console.log(`💰 Payment verified for ID: ${paymentId}`);

        // 2. Arkaplanda Provisioning Başlat
        // Bu işlemi bir 'worker' veya 'background job' gibi düşünebiliriz.
        const site = await provisioningService.provisionSite({
            userId,
            templateId,
            siteName
        });

        res.status(200).json({
            status: 'success',
            message: 'Purchase processed and site is being provisioned',
            data: { siteId: site.id, slug: site.slug }
        });
    } catch (error) {
        console.error('Purchase Error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to process purchase' });
    }
};
