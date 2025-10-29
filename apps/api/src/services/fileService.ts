import { s3Storage } from '@demo-saas/config';
import { prisma } from '@demo-saas/database';
import { logger } from '../utils/logger';
import path from 'path';
import sharp from 'sharp';

interface UploadFileParams {
  file: Buffer;
  filename: string;
  contentType: string;
  tenantId: string;
  userId: string;
  directory?: string;
  metadata?: Record<string, string>;
}

interface ListFilesParams {
  tenantId: string;
  directory?: string;
  limit?: number;
  cursor?: string;
}

interface DeleteFileParams {
  tenantId: string;
  fileId: string;
  userId: string;
}

interface CreateDirectoryParams {
  tenantId: string;
  userId: string;
  directory: string;
}

export class FileService {
  /**
   * Upload a file to S3 and store metadata in database
   */
  async uploadFile({
    file,
    filename,
    contentType,
    tenantId,
    userId,
    directory = '',
    metadata = {},
  }: UploadFileParams) {
    try {
      // Generate a tenant-specific file key
      const normalizedDirectory = directory.startsWith('/')
        ? directory.slice(1)
        : directory;
      
      const fileDirectory = `tenants/${tenantId}/files/${normalizedDirectory}`;
      const fileKey = s3Storage.generateUniqueKey(filename, fileDirectory);
      
      // Upload file to S3
      const fileUrl = await s3Storage.uploadFile(file, fileKey, contentType, {
        tenantId,
        userId,
        originalFilename: filename,
        ...metadata,
      });
      
      // Generate thumbnail for images
      let thumbnailUrl: string | undefined;
      if (contentType.startsWith('image/')) {
        try {
          const thumbnail = await sharp(file)
            .resize(300, 300, { fit: 'inside' })
            .toBuffer();
          
          const thumbnailKey = `${path.dirname(fileKey)}/thumbnails/${path.basename(fileKey)}`;
          thumbnailUrl = await s3Storage.uploadFile(thumbnail, thumbnailKey, contentType, {
            tenantId,
            userId,
            originalFilename: filename,
            isThumbnail: 'true',
          });
        } catch (error) {
          logger.warn(`Failed to generate thumbnail for ${fileKey}:`, error);
        }
      }
      
      // Store file metadata in database
      const fileRecord = await prisma.asset.create({
        data: {
          name: filename,
          key: fileKey,
          url: fileUrl,
          thumbnailUrl,
          size: file.length,
          type: contentType,
          directory: normalizedDirectory,
          metadata,
          organization: {
            connect: {
              slug: tenantId,
            },
          },
          createdBy: {
            connect: {
              id: userId,
            },
          },
        },
      });
      
      logger.info(`File uploaded: ${fileKey}`, { tenantId, userId });
      
      // Create audit log
      await prisma.auditLog.create({
        data: {
          organizationId: fileRecord.organizationId,
          userId,
          action: 'FILE_UPLOADED',
          resource: 'Asset',
          resourceId: fileRecord.id,
          metadata: {
            filename,
            fileKey,
            size: file.length,
            contentType,
          },
        },
      });
      
      return fileRecord;
    } catch (error) {
      logger.error(`Error uploading file: ${error}`, { tenantId, userId, filename });
      throw error;
    }
  }
  
  /**
   * List files for a tenant
   */
  async listFiles({
    tenantId,
    directory = '',
    limit = 100,
    cursor,
  }: ListFilesParams) {
    try {
      // Normalize directory path
      const normalizedDirectory = directory.startsWith('/')
        ? directory.slice(1)
        : directory;
      
      // Query database for files
      const files = await prisma.asset.findMany({
        where: {
          organization: {
            slug: tenantId,
          },
          directory: normalizedDirectory,
        },
        orderBy: {
          updatedAt: 'desc',
        },
        take: limit,
        skip: cursor ? 1 : 0,
        cursor: cursor
          ? {
              id: cursor,
            }
          : undefined,
      });
      
      // Get directories (folders)
      const directories = await prisma.asset.groupBy({
        by: ['directory'],
        where: {
          organization: {
            slug: tenantId,
          },
          directory: {
            startsWith: normalizedDirectory ? `${normalizedDirectory}/` : '',
            not: normalizedDirectory,
          },
        },
      });
      
      // Extract unique top-level directories
      const topLevelDirs = new Set<string>();
      directories.forEach((dir) => {
        if (!dir.directory) return;
        
        const relativePath = normalizedDirectory
          ? dir.directory.slice(normalizedDirectory.length + 1)
          : dir.directory;
        
        const parts = relativePath.split('/');
        if (parts.length > 0) {
          topLevelDirs.add(parts[0]);
        }
      });
      
      // Create directory objects
      const directoryObjects = Array.from(topLevelDirs).map((dirName) => ({
        id: `dir_${dirName}`,
        name: dirName,
        isDirectory: true,
        type: 'directory',
        size: 0,
        url: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      
      // Combine files and directories
      const result = [
        ...directoryObjects,
        ...files.map((file) => ({
          id: file.id,
          name: file.name,
          type: file.type,
          size: file.size,
          url: file.url,
          thumbnailUrl: file.thumbnailUrl,
          createdAt: file.createdAt.toISOString(),
          updatedAt: file.updatedAt.toISOString(),
        })),
      ];
      
      return {
        files: result,
        nextCursor: files.length === limit ? files[files.length - 1].id : null,
      };
    } catch (error) {
      logger.error(`Error listing files: ${error}`, { tenantId, directory });
      throw error;
    }
  }
  
  /**
   * Delete a file
   */
  async deleteFile({ tenantId, fileId, userId }: DeleteFileParams) {
    try {
      // Get file record
      const file = await prisma.asset.findFirst({
        where: {
          id: fileId,
          organization: {
            slug: tenantId,
          },
        },
      });
      
      if (!file) {
        throw new Error('File not found');
      }
      
      // Delete file from S3
      await s3Storage.deleteFile(file.key);
      
      // Delete thumbnail if exists
      if (file.thumbnailUrl) {
        const thumbnailKey = `${path.dirname(file.key)}/thumbnails/${path.basename(file.key)}`;
        try {
          await s3Storage.deleteFile(thumbnailKey);
        } catch (error) {
          logger.warn(`Failed to delete thumbnail: ${thumbnailKey}`, { error });
        }
      }
      
      // Delete file record from database
      await prisma.asset.delete({
        where: {
          id: fileId,
        },
      });
      
      // Create audit log
      await prisma.auditLog.create({
        data: {
          organizationId: file.organizationId,
          userId,
          action: 'FILE_DELETED',
          resource: 'Asset',
          resourceId: fileId,
          metadata: {
            filename: file.name,
            fileKey: file.key,
          },
        },
      });
      
      logger.info(`File deleted: ${file.key}`, { tenantId, userId });
      
      return { success: true };
    } catch (error) {
      logger.error(`Error deleting file: ${error}`, { tenantId, fileId, userId });
      throw error;
    }
  }
  
  /**
   * Create a directory
   */
  async createDirectory({ tenantId, userId, directory }: CreateDirectoryParams) {
    try {
      // Normalize directory path
      const normalizedDirectory = directory.startsWith('/')
        ? directory.slice(1)
        : directory;
      
      // Check if directory already exists
      const existingDir = await prisma.asset.findFirst({
        where: {
          organization: {
            slug: tenantId,
          },
          directory: normalizedDirectory,
          name: '.directory',
        },
      });
      
      if (existingDir) {
        return existingDir;
      }
      
      // Create an empty file to represent the directory
      const fileKey = `tenants/${tenantId}/files/${normalizedDirectory}/.directory`;
      const fileUrl = await s3Storage.uploadFile(
        Buffer.from(''),
        fileKey,
        'application/octet-stream',
        {
          tenantId,
          userId,
          isDirectory: 'true',
        }
      );
      
      // Store directory metadata in database
      const dirRecord = await prisma.asset.create({
        data: {
          name: '.directory',
          key: fileKey,
          url: fileUrl,
          size: 0,
          type: 'application/octet-stream',
          directory: normalizedDirectory,
          metadata: { isDirectory: 'true' },
          organization: {
            connect: {
              slug: tenantId,
            },
          },
          createdBy: {
            connect: {
              id: userId,
            },
          },
        },
      });
      
      logger.info(`Directory created: ${normalizedDirectory}`, { tenantId, userId });
      
      // Create audit log
      await prisma.auditLog.create({
        data: {
          organizationId: dirRecord.organizationId,
          userId,
          action: 'DIRECTORY_CREATED',
          resource: 'Asset',
          resourceId: dirRecord.id,
          metadata: {
            directory: normalizedDirectory,
          },
        },
      });
      
      return dirRecord;
    } catch (error) {
      logger.error(`Error creating directory: ${error}`, { tenantId, userId, directory });
      throw error;
    }
  }
  
  /**
   * Get file details
   */
  async getFile(tenantId: string, fileId: string) {
    try {
      const file = await prisma.asset.findFirst({
        where: {
          id: fileId,
          organization: {
            slug: tenantId,
          },
        },
      });
      
      if (!file) {
        throw new Error('File not found');
      }
      
      return file;
    } catch (error) {
      logger.error(`Error getting file: ${error}`, { tenantId, fileId });
      throw error;
    }
  }
  
  /**
   * Generate a signed URL for a file
   */
  async getSignedUrl(tenantId: string, fileId: string, expiresIn: number = 3600) {
    try {
      const file = await this.getFile(tenantId, fileId);
      
      const signedUrl = await s3Storage.getSignedUrl(file.key, expiresIn);
      
      return { signedUrl };
    } catch (error) {
      logger.error(`Error generating signed URL: ${error}`, { tenantId, fileId });
      throw error;
    }
  }
}

export const fileService = new FileService();
