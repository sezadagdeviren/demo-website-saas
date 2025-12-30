import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { success, error } from '../utils/response';

const router = Router();

/**
 * PayTR Mock Ödeme Oluşturma
 */
router.post('/paytr-payments', async (req, res) => {
    try {
        const { siteId, amount, currency, description, metadata, userEmail } = req.body;

        console.log(`[PAYMENT] Mock PayTR request for ${userEmail}: ${amount} ${currency}`);

        // Veritabanına ödeme kaydı ekle (PENDING veya COMPLETED mock)
        const payment = await prisma.payment.create({
            data: {
                siteId,
                amount: parseFloat(amount),
                currency: currency || 'TRY',
                status: 'COMPLETED', // Mocking successful payment
                method: 'CREDIT_CARD',
                provider: 'PAYTR',
                description,
                metadata: metadata || {},
                userId: (req as any).user?.id || 'anonymous' // Auth middleware should be used if possible
            }
        });

        res.json(success({
            message: 'Payment simulated successfully',
            paymentId: payment.id,
            status: 'success'
        }));
    } catch (err) {
        console.error('[PAYMENT] Error:', err);
        res.status(500).json(error('Failed to process payment mockup'));
    }
});

export default router;
