import { Router } from 'express';
import authRoutes from './auth.routes';
import adminRoutes from './admin.routes';
import userRoutes from './user.routes';
import siteRoutes from './site.routes';
import domainRoutes from './domain.routes';
import templateRoutes from './template.routes';
import planRoutes from './plan.routes';
import purchaseRoutes from './purchase.routes';

import paymentRoutes from './payment.routes';

const router = Router();

// Route registration to match previous structure
router.use('/admin', authRoutes);      // handles /admin/login
router.use('/auth', authRoutes);       // handles /auth/login, /auth/register (Marketplace)
router.use('/admin', adminRoutes);     // handles /admin/health, /admin/stats, etc.
router.use('/admin/users', userRoutes); // handles /admin/users
router.use('/admin/sites', siteRoutes);  // handles /admin/sites and /admin/sites/:id

// Site content and domains (non-admin paths)
router.use('/sites', siteRoutes);       // handles /sites (POST creation) and /sites/:id
router.use('/domains', domainRoutes);   // handles /domains/check
router.use('/', paymentRoutes);         // handles /paytr-payments

// Other public/shared routes
router.use('/templates', templateRoutes);
router.use('/hosting-plans', planRoutes);
router.use('/purchase', purchaseRoutes);

export default router;
