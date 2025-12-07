import { Express } from 'express';
import tenantRoutes from './tenantRoutes';
import authRoutes from './authRoutes';
import webhookRoutes from './webhookRoutes';
import paymentRoutes from './paymentRoutes';
import paytrRoutes from './paytrRoutes';
import fileRoutes from './fileRoutes';
import templateRoutes from './templates';
import dashboardRoutes from './dashboardRoutes';
import siteRoutes from './siteRoutes';
import siteCustomizationRoutes from './siteCustomizationRoutes';
import adminRoutes from './adminRoutes';
// Import other routes as they are created

/**
 * Set up all API routes
 */
export const setupRoutes = (app: Express) => {
  const apiPrefix = '/api/v1';

  // Health check route
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Register routes
  app.use(`${apiPrefix}/tenants`, tenantRoutes);
  app.use(`${apiPrefix}/auth`, authRoutes);
  app.use(`${apiPrefix}/webhooks`, webhookRoutes);
  app.use(`${apiPrefix}/payments`, paymentRoutes);
  app.use(`${apiPrefix}/paytr`, paytrRoutes);
  app.use(`${apiPrefix}/tenants/:tenantId/files`, fileRoutes);
  app.use(`${apiPrefix}/templates`, templateRoutes);
  app.use(`${apiPrefix}/dashboard`, dashboardRoutes);
  app.use(`${apiPrefix}/sites`, siteRoutes);
  app.use(`${apiPrefix}/sites`, siteCustomizationRoutes); // Site customization
  app.use(`${apiPrefix}/admin`, adminRoutes);

  // 404 handler
  app.use('*', (req, res) => {
    res.status(404).json({
      status: 'error',
      message: 'Not Found',
    });
  });
};