import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '@demo-saas/config';
import { prisma } from '@demo-saas/database';
import { AppError } from './errorHandler';


// Interface to extend Express Request
export interface AuthenticatedRequest extends Request {
  userId?: string;
  userRole?: string;
  tenantId?: string;
}

// JWT payload interface
interface JwtPayload {
  userId: string;
  role: string;
}

/**
 * Middleware to protect routes with JWT authentication
 */
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // 1. Get token from Authorization header or cookie
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies.token) {
      token = req.cookies.token;
    }

    // Check if token exists
    if (!token) {
      return next(new AppError('Authentication required', 401));
    }

    // 2. Verify token
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    // 3. Check if user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true },
    });

    if (!user) {
      return next(new AppError('User no longer exists', 401));
    }

    // 4. Check if token is still valid in the database
    const session = await prisma.session.findFirst({
      where: {
        userId: user.id,
        token,
        expiresAt: { gt: new Date() },
      },
    });

    if (!session) {
      return next(new AppError('Session expired, please log in again', 401));
    }

    // 5. Attach user info to request
    req.userId = user.id;
    req.userRole = user.role;

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(new AppError('Invalid token', 401));
    }
    next(error);
  }
};

/**
 * Middleware to restrict access based on user roles
 */
export const restrictTo = (...roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.userRole) {
      return next(new AppError('Authentication required', 401));
    }

    if (!roles.includes(req.userRole)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    next();
  };
};

/**
 * Middleware to check if user belongs to the tenant's organization
 */
export const checkTenantAccess = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // Skip for admin users
    if (req.userRole === 'ADMIN' || req.userRole === 'SUPER_ADMIN') {
      return next();
    }

    if (!req.userId || !req.tenantId) {
      return next(new AppError('Authentication and tenant identification required', 401));
    }

    // In the new model, tenant ID IS the user ID (or the ID of the resource owner)
    // Check if user has access to this tenant
    if (req.userId !== req.tenantId) {
      return next(new AppError('You do not have access to this tenant', 403));
    }

    next();
  } catch (error) {
    next(error);
  }
};

// Export auth as alias for authenticate
export const auth = authenticate;

// Export requireSuperAdmin as alias for restrictTo('SUPER_ADMIN')
export const requireSuperAdmin = restrictTo('SUPER_ADMIN');

// Export requireAdmin as alias for restrictTo('SUPER_ADMIN', 'ADMIN')
export const requireAdmin = restrictTo('SUPER_ADMIN', 'ADMIN');
