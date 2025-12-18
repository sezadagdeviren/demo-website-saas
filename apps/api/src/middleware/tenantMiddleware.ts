import { Request, Response, NextFunction } from 'express';
import { prisma } from '@demo-saas/database';
import { AppError } from './errorHandler';
import { logger } from '../utils/logger';

// Interface to extend Express Request
declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      organizationId?: string;
      tenantPrisma?: typeof prisma;
    }
  }
}

/**
 * Middleware to identify tenant from request
 * Can identify tenant from:
 * 1. Header: x-tenant-id
 * 2. Subdomain: {tenant}.domain.com
 * 3. Custom domain mapping
 */
export const identifyTenant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    let tenantId: string | undefined;

    // 1. Check header
    const headerTenantId = req.headers['x-tenant-id'] as string;
    if (headerTenantId) {
      tenantId = headerTenantId;
    }

    // 2. Check subdomain
    if (!tenantId) {
      const host = req.headers.host || '';
      const subdomain = host.split('.')[0];

      if (subdomain && subdomain !== 'www' && subdomain !== 'api') {
        // Look up organization by slug
        const organization = await prisma.organization.findUnique({
          where: { slug: subdomain },
          select: { id: true, slug: true },
        });

        if (organization) {
          tenantId = organization.slug;
        }
      }
    }

    // 3. Check custom domain
    if (!tenantId) {
      const host = req.headers.host || '';

      // Look up domain in database
      const domain = await prisma.domain.findUnique({
        where: { domain: host },
        include: {
          site: {
            select: { organizationId: true }
          }
        },
      });

      if (domain && domain.site) {
        // Get organization by ID
        const organization = await prisma.organization.findUnique({
          where: { id: domain.site.organizationId },
          select: { slug: true },
        });

        if (organization) {
          tenantId = organization.slug;
        }
      }
    }

    // If tenant ID is found, attach it to the request
    if (tenantId) {
      // Get organization by slug
      const organization = await prisma.organization.findUnique({
        where: { slug: tenantId },
        select: { id: true, schemaName: true },
      });

      if (!organization) {
        return next(new AppError('Tenant not found', 404));
      }

      // Attach tenant info to request
      req.tenantId = tenantId;
      req.organizationId = organization.id;

      // Log tenant request
      logger.debug(`Request for tenant: ${tenantId}`, {
        tenantId,
        path: req.path,
        method: req.method,
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to require tenant identification
 * Use this for routes that must have a tenant
 */
export const requireTenant = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.tenantId) {
    return next(new AppError('Tenant identification required', 400));
  }

  next();
};
