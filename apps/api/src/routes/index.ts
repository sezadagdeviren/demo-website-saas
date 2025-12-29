import { Express } from 'express';
import tenantRoutes from './tenantRoutes';
import authRoutes from './authRoutes';
import passwordResetRoutes from './passwordResetRoutes';
import paytrRoutes from './paytrRoutes';
import paytrPaymentRoutes from './paytrPaymentRoutes';
import fileRoutes from './fileRoutes';
import templateRoutes from './templates';
import dashboardRoutes from './dashboardRoutes';
import siteRoutes from './siteRoutes';
import siteCustomizationRoutes from './siteCustomizationRoutes';
import contentRoutes from './contentRoutes';
import adminRoutes from './adminRoutes';
import domainRoutes from './domainRoutes';
import hostingRoutes from './hostingRoutes';
import hostingPlanRoutes from './hostingPlanRoutes';
import storeRoutes from './storeRoutes';

/**
 * Set up all API routes
 */
export const setupRoutes = (app: Express) => {
  const apiPrefix = '/api/v1';

  // Root route
  app.get('/', (req, res) => {
    res.status(200).json({
      name: 'Demo SaaS API',
      version: '1.0.0',
      status: 'active'
    });
  });

  // Health check route
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Dummy favicon route
  app.get('/favicon.ico', (req, res) => res.status(204).end());
  // Register routes
  app.use(`${apiPrefix}/tenants`, tenantRoutes);
  app.use(`${apiPrefix}/auth`, authRoutes);
  app.use(`${apiPrefix}/auth`, passwordResetRoutes); // Password reset

  // PayTR routes
  app.use(`${apiPrefix}/paytr`, paytrRoutes);
  app.use(`${apiPrefix}/paytr-payments`, paytrPaymentRoutes); // PayTR payment tracking


  app.use(`${apiPrefix}/tenants/:tenantId/files`, fileRoutes);
  app.use(`${apiPrefix}/templates`, templateRoutes);
  app.use(`${apiPrefix}/dashboard`, dashboardRoutes);
  app.use(`${apiPrefix}/sites`, siteRoutes);
  app.use(`${apiPrefix}/sites`, siteCustomizationRoutes); // Site customization
  app.use(`${apiPrefix}/sites`, contentRoutes); // Content management
  app.use(`${apiPrefix}/domains`, domainRoutes); // Domain management
  app.use(`${apiPrefix}/hosting-plans`, hostingPlanRoutes); // Hosting Plans
  app.use(`${apiPrefix}/admin/sites`, hostingRoutes); // Hosting management
  app.use(`${apiPrefix}/admin`, adminRoutes);
  app.use(`${apiPrefix}/store`, storeRoutes); // Public store API

  // 404 handler
  app.use('*', (req, res) => {
    res.status(404).json({
      status: 'error',
      message: 'Not Found',
    });
  });
};