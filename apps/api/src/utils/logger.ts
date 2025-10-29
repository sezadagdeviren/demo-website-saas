import winston from 'winston';
import { env } from '@demo-saas/config';

// Define log format
const logFormat = winston.format.printf(({ level, message, timestamp, tenantId, ...metadata }) => {
  let logMessage = `${timestamp} [${level}]: ${message}`;
  
  // Add tenant ID if available
  if (tenantId) {
    logMessage = `${timestamp} [${level}] [Tenant: ${tenantId}]: ${message}`;
  }
  
  // Add metadata if available
  if (Object.keys(metadata).length > 0) {
    logMessage += ` ${JSON.stringify(metadata)}`;
  }
  
  return logMessage;
});

// Create logger
export const logger = winston.createLogger({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    logFormat
  ),
  defaultMeta: { service: 'api' },
  transports: [
    // Console transport
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        logFormat
      ),
    }),
    // File transport for errors
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error',
      maxsize: 10485760, // 10MB
      maxFiles: 5,
    }),
    // File transport for all logs
    new winston.transports.File({ 
      filename: 'logs/combined.log',
      maxsize: 10485760, // 10MB
      maxFiles: 5,
    }),
  ],
});

// Create a tenant-aware logger
export const tenantLogger = (tenantId: string) => {
  return {
    info: (message: string, metadata: Record<string, any> = {}) => {
      logger.info(message, { tenantId, ...metadata });
    },
    error: (message: string, metadata: Record<string, any> = {}) => {
      logger.error(message, { tenantId, ...metadata });
    },
    warn: (message: string, metadata: Record<string, any> = {}) => {
      logger.warn(message, { tenantId, ...metadata });
    },
    debug: (message: string, metadata: Record<string, any> = {}) => {
      logger.debug(message, { tenantId, ...metadata });
    },
  };
};
