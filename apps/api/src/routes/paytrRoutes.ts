import { Router } from 'express';
import {
  createPayment,
  handleWebhook,
  checkPayment,
  refundPayment,
} from '../controllers/paytrController';
import { authenticate, checkTenantAccess } from '../middleware/authMiddleware';
import { identifyTenant, requireTenant } from '../middleware/tenantMiddleware';

const router = Router();

// Webhook route - kimlik doğrulama gerektirmez
router.post('/webhook', handleWebhook);

// Diğer route'lar kimlik doğrulama ve tenant kontrolü gerektirir
router.use(authenticate);
router.use(identifyTenant);
router.use(requireTenant);
router.use(checkTenantAccess);

// PayTR route'ları
router.post('/create-payment', createPayment);
router.get('/check-payment/:merchantOid', checkPayment);
router.post('/refund/:merchantOid', refundPayment);

export default router;
