import { Router } from 'express';
import {
  createPaymentIntent,
  createSubscription,
  cancelSubscription,
  attachPaymentMethod,
  createBillingPortalSession,
  createCheckoutSession,
} from '../controllers/paymentController';
import { authenticate, checkTenantAccess } from '../middleware/authMiddleware';
import { identifyTenant, requireTenant } from '../middleware/tenantMiddleware';

const router = Router();

// Tüm ödeme route'ları kimlik doğrulama ve tenant kontrolü gerektirir
router.use(authenticate);
router.use(identifyTenant);
router.use(requireTenant);
router.use(checkTenantAccess);

// Ödeme route'ları
router.post('/payment-intents', createPaymentIntent);
router.post('/subscriptions', createSubscription);
router.post('/subscriptions/cancel', cancelSubscription);
router.post('/payment-methods/attach', attachPaymentMethod);
router.post('/billing-portal', createBillingPortalSession);
router.post('/checkout-sessions', createCheckoutSession);

export default router;
