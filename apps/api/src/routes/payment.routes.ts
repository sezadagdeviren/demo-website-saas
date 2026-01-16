import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { success, error } from '../utils/response';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET as string;

// Auth Middleware
const authenticate = async (req: any, res: any, next: any) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json(error('Unauthorized'));

        const decoded = jwt.verify(token, JWT_SECRET) as any;
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json(error('Unauthorized'));
    }
};

/**
 * PayTR Mock Ödeme Oluşturma
 */
router.post('/paytr-payments', authenticate, async (req, res) => {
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
                userId: (req as any).user.id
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
