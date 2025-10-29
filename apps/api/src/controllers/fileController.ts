import { Request, Response, NextFunction } from 'express';
import { fileService } from '../services/fileService';
import { logger } from '../utils/logger';
import multer from 'multer';
import { z } from 'zod';

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  }
});

// Middleware to handle file uploads
export const uploadMiddleware = upload.array('files', 10); // Max 10 files

// Validation schemas
const listFilesSchema = z.object({
  directory: z.string().optional(),
  limit: z.string().transform(Number).optional(),
  cursor: z.string().optional(),
});

const createDirectorySchema = z.object({
  directory: z.string().min(1),
});

const getSignedUrlSchema = z.object({
  fileId: z.string().uuid(),
  expiresIn: z.string().transform(Number).optional(),
});

/**
 * Upload files
 */
export const uploadFiles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.params.tenantId;
    const userId = req.user!.id;
    const files = req.files as Express.Multer.File[];
    const { directory } = req.body;
    
    if (!files || files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }
    
    const results = await Promise.all(
      files.map(async (file) => {
        try {
          const result = await fileService.uploadFile({
            file: file.buffer,
            filename: file.originalname,
            contentType: file.mimetype,
            tenantId,
            userId,
            directory,
            metadata: {
              originalSize: file.size.toString(),
            },
          });
          
          return {
            id: result.id,
            name: result.name,
            url: result.url,
            thumbnailUrl: result.thumbnailUrl,
            size: result.size,
            type: result.type,
            createdAt: result.createdAt,
          };
        } catch (error) {
          logger.error(`Error uploading file ${file.originalname}:`, error);
          return {
            name: file.originalname,
            error: 'Failed to upload file',
          };
        }
      })
    );
    
    return res.status(201).json({
      message: `${results.filter(r => !('error' in r)).length} of ${files.length} files uploaded successfully`,
      files: results,
    });
  } catch (error) {
    logger.error('Error in uploadFiles:', error);
    next(error);
  }
};

/**
 * List files
 */
export const listFiles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.params.tenantId;
    
    const validationResult = listFilesSchema.safeParse(req.query);
    if (!validationResult.success) {
      return res.status(400).json({ 
        message: 'Invalid query parameters', 
        errors: validationResult.error.flatten() 
      });
    }
    
    const { directory, limit, cursor } = validationResult.data;
    
    const result = await fileService.listFiles({
      tenantId,
      directory,
      limit,
      cursor,
    });
    
    return res.json(result);
  } catch (error) {
    logger.error('Error in listFiles:', error);
    next(error);
  }
};

/**
 * Delete file
 */
export const deleteFile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.params.tenantId;
    const fileId = req.params.fileId;
    const userId = req.user!.id;
    
    await fileService.deleteFile({
      tenantId,
      fileId,
      userId,
    });
    
    return res.json({ message: 'File deleted successfully' });
  } catch (error) {
    logger.error('Error in deleteFile:', error);
    next(error);
  }
};

/**
 * Create directory
 */
export const createDirectory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.params.tenantId;
    const userId = req.user!.id;
    
    const validationResult = createDirectorySchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ 
        message: 'Invalid request body', 
        errors: validationResult.error.flatten() 
      });
    }
    
    const { directory } = validationResult.data;
    
    const result = await fileService.createDirectory({
      tenantId,
      userId,
      directory,
    });
    
    return res.status(201).json({
      message: 'Directory created successfully',
      directory: {
        id: result.id,
        path: directory,
        createdAt: result.createdAt,
      },
    });
  } catch (error) {
    logger.error('Error in createDirectory:', error);
    next(error);
  }
};

/**
 * Get file details
 */
export const getFile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.params.tenantId;
    const fileId = req.params.fileId;
    
    const file = await fileService.getFile(tenantId, fileId);
    
    return res.json(file);
  } catch (error) {
    logger.error('Error in getFile:', error);
    next(error);
  }
};

/**
 * Get signed URL for a file
 */
export const getSignedUrl = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.params.tenantId;
    
    const validationResult = getSignedUrlSchema.safeParse(req.query);
    if (!validationResult.success) {
      return res.status(400).json({ 
        message: 'Invalid query parameters', 
        errors: validationResult.error.flatten() 
      });
    }
    
    const { fileId, expiresIn } = validationResult.data;
    
    const result = await fileService.getSignedUrl(tenantId, fileId, expiresIn);
    
    return res.json(result);
  } catch (error) {
    logger.error('Error in getSignedUrl:', error);
    next(error);
  }
};
