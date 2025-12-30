import { Router } from 'express';
import { handlePurchaseSuccess } from '../controllers/purchaseController';

const router = Router();

router.post('/success', handlePurchaseSuccess);

export default router;
