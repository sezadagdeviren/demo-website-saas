import { s3Storage } from '@demo-saas/config';
import { prisma } from '@demo-saas/database';
import { logger } from '../utils/logger';
import path from 'path';
import sharp from 'sharp';

interface UploadFileParams {
  file: Buffer;
  filename: string;
  contentType: string;
  userId: string;
  directory?: string;
  metadata?: Record<string, string>;
}

interface ListFilesParams {
  userId: string;
  directory?: string;
  limit?: number;
  cursor?: string;
}

interface DeleteFileParams {
  userId: string;
  fileId: string;
}

interface CreateDirectoryParams {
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
    userId,
    directory = '',
    metadata = {},
  }: UploadFileParams) {
    try {
      // Normalize directory path
      const normalizedDirectory = directory.startsWith('/')
        ? directory.slice(1)
        : directory;

      const fileDirectory = `users/${userId}/files/${normalizedDirectory}`;
      const fileKey = s3Storage.generateUniqueKey(filename, fileDirectory);

      // Upload file to S3
      const fileUrl = await s3Storage.uploadFile(file, fileKey, contentType, {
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
            userId,
            originalFilename: filename,
            isThumbnail: 'true',
          });
        } catch (error) {
          logger.warn(`Failed to generate thumbnail for ${fileKey}:`, error);
        }
      }

      // Store file metadata in database
      const fileRecord = await prisma.mediaAsset.create({
        data: {
          name: filename,
          key: fileKey,
          url: fileUrl,
          thumbnailUrl,
          size: file.length,
          type: contentType,
          directory: normalizedDirectory,
          metadata,
          user: {
            connect: {
              id: userId,
            },
          },
          createdBy: {
            connect: {
              id: userId,
            },
          },
        },
      });

      logger.info(`File uploaded: ${fileKey}`, { userId });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'FILE_UPLOADED',
          resource: 'MediaAsset',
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
      logger.error(`Error uploading file: ${error}`, { userId, filename });
      throw error;
    }
  }

  /**
   * List files for a tenant
   */
  async listFiles({
    userId,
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
      const files = await prisma.mediaAsset.findMany({
        where: {
          userId,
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
      const directories = await prisma.mediaAsset.groupBy({
        by: ['directory'],
        where: {
          userId,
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
      logger.error(`Error listing files: ${error}`, { userId, directory });
      throw error;
    }
  }

  async deleteFile({ userId, fileId }: DeleteFileParams) {
    try {
      // Get file record
      const file = await prisma.mediaAsset.findFirst({
        where: {
          id: fileId,
          userId,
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
      await prisma.mediaAsset.delete({
        where: {
          id: fileId,
        },
      });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'FILE_DELETED',
          resource: 'MediaAsset',
          resourceId: fileId,
          metadata: {
            filename: file.name,
            fileKey: file.key,
          },
        },
      });

      logger.info(`File deleted: ${file.key}`, { userId });

      return { success: true };
    } catch (error) {
      logger.error(`Error deleting file: ${error}`, { fileId, userId });
      throw error;
    }
  }

  async createDirectory({ userId, directory }: CreateDirectoryParams) {
    try {
      // Normalize directory path
      const normalizedDirectory = directory.startsWith('/')
        ? directory.slice(1)
        : directory;

      // Check if directory already exists
      const existingDir = await prisma.mediaAsset.findFirst({
        where: {
          userId,
          directory: normalizedDirectory,
          name: '.directory',
        },
      });

      if (existingDir) {
        return existingDir;
      }

      // Create an empty file to represent the directory
      const fileKey = `users/${userId}/files/${normalizedDirectory}/.directory`;
      const fileUrl = await s3Storage.uploadFile(
        Buffer.from(''),
        fileKey,
        'application/octet-stream',
        {
          userId,
          isDirectory: 'true',
        }
      );

      // Store directory metadata in database
      const dirRecord = await prisma.mediaAsset.create({
        data: {
          name: '.directory',
          key: fileKey,
          url: fileUrl,
          size: 0,
          type: 'application/octet-stream',
          directory: normalizedDirectory,
          metadata: { isDirectory: 'true' },
          user: {
            connect: {
              id: userId,
            },
          },
          createdBy: {
            connect: {
              id: userId,
            },
          },
        },
      });

      logger.info(`Directory created: ${normalizedDirectory}`, { userId });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'DIRECTORY_CREATED',
          resource: 'MediaAsset',
          resourceId: dirRecord.id,
          metadata: {
            directory: normalizedDirectory,
          },
        },
      });

      return dirRecord;
    } catch (error) {
      logger.error(`Error creating directory: ${error}`, { userId, directory });
      throw error;
    }
  }

  /**
   * Get file details
   */
  async getFile(userId: string, fileId: string) {
    try {
      const file = await prisma.mediaAsset.findFirst({
        where: {
          id: fileId,
          userId,
        },
      });

      if (!file) {
        throw new Error('File not found');
      }

      return file;
    } catch (error) {
      logger.error(`Error getting file: ${error}`, { userId, fileId });
      throw error;
    }
  }

  /**
   * Generate a signed URL for a file
   */
  async getSignedUrl(userId: string, fileId: string, expiresIn: number = 3600) {
    try {
      const file = await this.getFile(userId, fileId);

      const signedUrl = await s3Storage.getSignedUrl(file.key, expiresIn);

      return { signedUrl };
    } catch (error) {
      logger.error(`Error generating signed URL: ${error}`, { userId, fileId });
      throw error;
    }
  }
}

export const fileService = new FileService();
