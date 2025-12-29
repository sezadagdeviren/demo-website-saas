import { Router } from 'express';
import * as auth from '../controllers/admin/adminAuthController';
import * as stats from '../controllers/admin/adminStatsController';
import * as users from '../controllers/admin/adminUserController';
import * as sites from '../controllers/admin/adminSiteController';
import * as logs from '../controllers/admin/adminLogController';
import * as orders from '../controllers/admin/adminOrderController';
import * as settings from '../controllers/admin/adminSettingsController';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// Public Admin Routes
router.post('/login', auth.login);

// Protected Admin Routes (Require SUPER_ADMIN or ADMIN role)
router.use(authenticate);
router.use(requireAdmin);

// Public Health Check (Super Admin level but accessible for monitoring)
router.get('/health', auth.getHealth);

// Settings
router.get('/settings', settings.getSettings);
router.put('/settings', settings.updateSettings);

// Statistics & Reports
router.get('/stats', stats.getOverview);
router.get('/stats/growth', stats.getGrowth);
router.get('/stats/revenue', stats.getRevenue);
router.get('/stats/top-templates', stats.getTopTemplates);
router.get('/stats/churn', stats.getChurnRate);
router.get('/stats/export', stats.exportData);

// Users Management
router.get('/users', users.getUsers);
router.post('/users', users.createUser);
router.put('/users/:id', users.updateUser);
router.delete('/users/:id', users.deleteUser);
router.post('/users/:id/ban', users.banUser);
router.post('/users/:id/suspend', users.suspendUser);
router.post('/users/:id/activate', users.activateUser);

// Sites Management
router.get('/sites', sites.getSites);
router.get('/sites/:id', sites.getSiteDetails);
router.put('/sites/:id', sites.updateSite);
router.delete('/sites/:id', sites.deleteSite);
router.post('/sites/:id/suspend', sites.suspendSite);
router.post('/sites/:id/activate', sites.activateSite);

// Advanced Site Configuration (Super Admin)
router.get('/sites/:id/advanced-config', sites.getAdvancedConfig);
router.put('/sites/:id/global-styles', sites.updateGlobalStyles);
router.put('/sites/:id/brand-settings', sites.updateBrandSettings);
router.put('/sites/:id/typography', sites.updateTypography);
router.put('/sites/:id/api-keys', sites.updateApiKeys);
router.put('/sites/:id/custom-code', sites.updateCustomCode);

// Logs & Activity
router.get('/activity', logs.getActivity);
router.get('/logs', logs.getAuditLogs);
router.get('/audit-logs', logs.getAuditLogs); // Alias

// Orders & Payments
router.get('/orders', orders.getOrders);

export default router;
