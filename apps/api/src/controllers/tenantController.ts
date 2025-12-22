import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { TenantService } from '../services/tenantService';
import { AppError } from '../middleware/errorHandler';

// Initialize tenant service
const tenantService = new TenantService();

// Validation schemas
const createTenantSchema = z.object({
  planId: z.string(),
  email: z.string().email(),
});

const offboardingSchema = z.object({
  reason: z.string().optional(),
});

/**
 * Create a new tenant
 */
export const createTenant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Validate request body
    const validatedData = createTenantSchema.parse(req.body);

    // Check if user is authenticated
    if (!req.userId) {
      return next(new AppError('Authentication required', 401));
    }

    // Create tenant
    const result = await tenantService.createTenant({
      ...validatedData,
      userId: req.userId,
    });

    res.status(201).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Complete tenant onboarding
 */
export const completeOnboarding = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Check if user ID is available
    if (!req.userId) {
      return next(new AppError('Authentication required', 401));
    }

    // Complete onboarding
    const result = await tenantService.completeOnboarding(req.userId);

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Start tenant offboarding
 */
export const startOffboarding = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Validate request body
    const validatedData = offboardingSchema.parse(req.body);

    // Check if user ID is available
    if (!req.userId) {
      return next(new AppError('Authentication required', 401));
    }

    // Start offboarding
    const result = await tenantService.startOffboarding({
      userId: req.userId,
      reason: validatedData.reason,
    });

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get tenant status
 */
export const getTenantStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Check if user ID is available
    if (!req.userId) {
      return next(new AppError('Authentication required', 401));
    }

    // Get tenant status
    const result = await tenantService.getTenantStatus(req.userId);

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
