import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { ZodError } from 'zod';
import { env } from '@demo-saas/config';

// Custom error class
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;
  
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// Error handler middleware
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Get tenant ID from request if available
  const tenantId = (req as any).tenantId || 'unknown';
  
  // Log error
  logger.error(`Error occurred: ${err.message}`, {
    tenantId,
    path: req.path,
    method: req.method,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
  });
  
  // Handle different types of errors
  if (err instanceof AppError) {
    // Operational errors - send message to client
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  } else if (err instanceof ZodError) {
    // Validation errors
    return res.status(400).json({
      status: 'error',
      message: 'Validation error',
      errors: err.errors,
    });
  } else {
    // Unknown errors - don't leak error details in production
    const statusCode = 500;
    const message = env.NODE_ENV === 'production'
      ? 'Something went wrong'
      : err.message || 'Something went wrong';
    
    return res.status(statusCode).json({
      status: 'error',
      message,
    });
  }
};
