import { Router } from 'express';
import { stripeWebhook } from '../controllers/webhookController';
import express from 'express';

const router = Router();

// Stripe webhook route
// NOT: Stripe webhook'ları için raw body gerekiyor, bu yüzden express.json() middleware'ini kullanmıyoruz
router.post('/stripe', express.raw({ type: 'application/json' }), stripeWebhook);

// İleride PayTR gibi diğer ödeme sistemleri için webhook route'ları eklenebilir
// router.post('/paytr', paytrWebhook);

export default router;
