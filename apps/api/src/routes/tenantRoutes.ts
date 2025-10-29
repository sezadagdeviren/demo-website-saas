import { Router } from 'express';
import { 
  createTenant, 
  completeOnboarding, 
  startOffboarding, 
  getTenantStatus 
} from '../controllers/tenantController';
import { authenticate, restrictTo, checkTenantAccess } from '../middleware/authMiddleware';
import { identifyTenant, requireTenant } from '../middleware/tenantMiddleware';

const router = Router();

// Public routes
router.post('/create', authenticate, createTenant);

// Protected routes that require tenant identification
router.use(authenticate);
router.use(identifyTenant);
router.use(requireTenant);
router.use(checkTenantAccess);

router.post('/onboarding/complete', completeOnboarding);
router.post('/offboarding/start', startOffboarding);
router.get('/status', getTenantStatus);

// Admin-only routes
router.use(restrictTo('ADMIN'));

// These routes are only accessible by platform admins
router.post('/offboarding/complete/:organizationId', async (req, res, next) => {
  try {
    // Implementation for admin to complete offboarding
    res.status(200).json({ status: 'success' });
  } catch (error) {
    next(error);
  }
});

export default router;
