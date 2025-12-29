import { Router } from 'express';
import { handlePurchaseSuccess } from '../controllers/purchaseController';

const router = Router();

// Satın alma başarı rotası
router.post('/purchase/success', handlePurchaseSuccess);

export default router;
