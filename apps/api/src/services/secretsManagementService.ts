import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import crypto from 'crypto';
import { env } from '@demo-saas/config';

/**
 * Secrets management service for secure storage and rotation
 */
export class SecretsManagementService {
  private readonly encryptionKey: string;
  private readonly rotationInterval = 90 * 24 * 60 * 60 * 1000; // 90 days in milliseconds

  constructor() {
    this.encryptionKey = env.JWT_SECRET; // Use JWT secret as encryption key
  }

  /**
   * Encrypt a secret value
   */
  private encrypt(secret: string): string {
    try {
      const iv = crypto.randomBytes(16);
      const cipher = crypto.createCipher('aes-256-cbc', this.encryptionKey);
      
      let encrypted = cipher.update(secret, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      return iv.toString('hex') + ':' + encrypted;
    } catch (error) {
      logger.error('Error encrypting secret:', error);
      throw new AppError('Failed to encrypt secret', 500);
    }
  }

  /**
   * Decrypt a secret value
   */
  private decrypt(encryptedSecret: string): string {
    try {
      const parts = encryptedSecret.split(':');
      if (parts.length !== 2) {
        throw new Error('Invalid encrypted secret format');
      }
      
      const iv = Buffer.from(parts[0], 'hex');
      const encrypted = parts[1];
      
      const decipher = crypto.createDecipher('aes-256-cbc', this.encryptionKey);
      
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      logger.error('Error decrypting secret:', error);
      throw new AppError('Failed to decrypt secret', 500);
    }
  }

  /**
   * Store a secret securely
   */
  async storeSecret(
    organizationId: string,
    secretName: string,
    secretValue: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    try {
      const encryptedValue = this.encrypt(secretValue);
      const secretId = crypto.randomUUID();
      
      // In a real implementation, this would store to a secure vault like:
      // - HashiCorp Vault
      // - AWS Secrets Manager
      // - Azure Key Vault
      // - Google Secret Manager
      
      // For now, we'll use a simple in-memory store (NOT PRODUCTION READY)
      const secret = {
        id: secretId,
        organizationId,
        name: secretName,
        encryptedValue,
        metadata: metadata || {},
        createdAt: new Date().toISOString(),
        lastRotatedAt: new Date().toISOString(),
        nextRotationAt: new Date(Date.now() + this.rotationInterval).toISOString(),
        isActive: true,
      };
      
      // Store in database (in production, use proper vault)
      await this.storeSecretInDatabase(secret);
      
      logger.info(`Secret stored: ${secretName} for organization ${organizationId}`);
    } catch (error) {
      logger.error('Error storing secret:', error);
      throw new AppError('Failed to store secret', 500);
    }
  }

  /**
   * Retrieve a secret
   */
  async getSecret(organizationId: string, secretName: string): Promise<string> {
    try {
      const secret = await this.getSecretFromDatabase(organizationId, secretName);
      
      if (!secret) {
        throw new AppError('Secret not found', 404);
      }
      
      if (!secret.isActive) {
        throw new AppError('Secret is inactive', 403);
      }
      
      const decryptedValue = this.decrypt(secret.encryptedValue);
      
      // Log secret access for audit
      logger.info(`Secret accessed: ${secretName} by organization ${organizationId}`);
      
      return decryptedValue;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error retrieving secret:', error);
      throw new AppError('Failed to retrieve secret', 500);
    }
  }

  /**
   * Rotate a secret
   */
  async rotateSecret(
    organizationId: string,
    secretName: string,
    newSecretValue?: string
  ): Promise<string> {
    try {
      const secret = await this.getSecretFromDatabase(organizationId, secretName);
      
      if (!secret) {
        throw new AppError('Secret not found', 404);
      }
      
      // Generate new secret if not provided
      const newValue = newSecretValue || this.generateSecureSecret();
      const encryptedValue = this.encrypt(newValue);
      
      // Update secret in database
      await this.updateSecretInDatabase(secret.id, {
        encryptedValue,
        lastRotatedAt: new Date().toISOString(),
        nextRotationAt: new Date(Date.now() + this.rotationInterval).toISOString(),
        version: (secret.version || 1) + 1,
      });
      
      // Archive old version
      await this.archiveSecretVersion(secret.id, secret.encryptedValue);
      
      logger.info(`Secret rotated: ${secretName} for organization ${organizationId}`);
      
      return newValue;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error rotating secret:', error);
      throw new AppError('Failed to rotate secret', 500);
    }
  }

  /**
   * List all secrets for an organization
   */
  async listSecrets(organizationId: string): Promise<Array<{
    name: string;
    createdAt: string;
    lastRotatedAt: string;
    nextRotationAt: string;
    isActive: boolean;
    version: number;
  }>> {
    try {
      const secrets = await this.getSecretsFromDatabase(organizationId);
      
      return secrets.map(secret => ({
        name: secret.name,
        createdAt: secret.createdAt,
        lastRotatedAt: secret.lastRotatedAt,
        nextRotationAt: secret.nextRotationAt,
        isActive: secret.isActive,
        version: secret.version || 1,
      }));
    } catch (error) {
      logger.error('Error listing secrets:', error);
      throw new AppError('Failed to list secrets', 500);
    }
  }

  /**
   * Delete a secret
   */
  async deleteSecret(organizationId: string, secretName: string): Promise<void> {
    try {
      const secret = await this.getSecretFromDatabase(organizationId, secretName);
      
      if (!secret) {
        throw new AppError('Secret not found', 404);
      }
      
      // Soft delete - mark as inactive
      await this.updateSecretInDatabase(secret.id, {
        isActive: false,
        deletedAt: new Date().toISOString(),
      });
      
      logger.info(`Secret deleted: ${secretName} for organization ${organizationId}`);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error deleting secret:', error);
      throw new AppError('Failed to delete secret', 500);
    }
  }

  /**
   * Check for secrets that need rotation
   */
  async getSecretsNeedingRotation(): Promise<Array<{
    organizationId: string;
    secretName: string;
    nextRotationAt: string;
  }>> {
    try {
      const now = new Date();
      const secrets = await this.getSecretsNeedingRotationFromDatabase(now);
      
      return secrets.map(secret => ({
        organizationId: secret.organizationId,
        secretName: secret.name,
        nextRotationAt: secret.nextRotationAt,
      }));
    } catch (error) {
      logger.error('Error getting secrets needing rotation:', error);
      return [];
    }
  }

  /**
   * Generate a secure random secret
   */
  private generateSecureSecret(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Store secret in database (placeholder implementation)
   */
  private async storeSecretInDatabase(secret: any): Promise<void> {
    // In production, this would store to a proper secrets database
    // For now, we'll use a simple in-memory store
    logger.info('Secret stored in database (placeholder)', { secretName: secret.name });
  }

  /**
   * Get secret from database (placeholder implementation)
   */
  private async getSecretFromDatabase(organizationId: string, secretName: string): Promise<any> {
    // In production, this would retrieve from a proper secrets database
    // For now, return null (not found)
    return null;
  }

  /**
   * Update secret in database (placeholder implementation)
   */
  private async updateSecretInDatabase(secretId: string, updates: any): Promise<void> {
    // In production, this would update in a proper secrets database
    logger.info('Secret updated in database (placeholder)', { secretId, updates });
  }

  /**
   * Get secrets from database (placeholder implementation)
   */
  private async getSecretsFromDatabase(organizationId: string): Promise<any[]> {
    // In production, this would retrieve from a proper secrets database
    return [];
  }

  /**
   * Get secrets needing rotation from database (placeholder implementation)
   */
  private async getSecretsNeedingRotationFromDatabase(now: Date): Promise<any[]> {
    // In production, this would query a proper secrets database
    return [];
  }

  /**
   * Archive secret version (placeholder implementation)
   */
  private async archiveSecretVersion(secretId: string, encryptedValue: string): Promise<void> {
    // In production, this would archive to a proper secrets database
    logger.info('Secret version archived (placeholder)', { secretId });
  }

  /**
   * Validate secret strength
   */
  validateSecretStrength(secret: string): {
    isValid: boolean;
    score: number;
    feedback: string[];
  } {
    const feedback: string[] = [];
    let score = 0;

    // Length check
    if (secret.length < 8) {
      feedback.push('Secret should be at least 8 characters long');
    } else {
      score += 1;
    }

    // Character variety check
    const hasLower = /[a-z]/.test(secret);
    const hasUpper = /[A-Z]/.test(secret);
    const hasNumber = /\d/.test(secret);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(secret);

    if (hasLower) score += 1;
    else feedback.push('Secret should contain lowercase letters');

    if (hasUpper) score += 1;
    else feedback.push('Secret should contain uppercase letters');

    if (hasNumber) score += 1;
    else feedback.push('Secret should contain numbers');

    if (hasSpecial) score += 1;
    else feedback.push('Secret should contain special characters');

    // Common patterns check
    const commonPatterns = [
      'password',
      '123456',
      'qwerty',
      'admin',
      'secret',
    ];

    const hasCommonPattern = commonPatterns.some(pattern => 
      secret.toLowerCase().includes(pattern)
    );

    if (hasCommonPattern) {
      feedback.push('Secret should not contain common patterns');
    } else {
      score += 1;
    }

    return {
      isValid: score >= 4,
      score: Math.min(score, 5),
      feedback,
    };
  }

  /**
   * Generate API key
   */
  generateApiKey(prefix: string = 'dws'): string {
    const randomPart = crypto.randomBytes(16).toString('hex');
    return `${prefix}_${randomPart}`;
  }

  /**
   * Generate webhook secret
   */
  generateWebhookSecret(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Generate database password
   */
  generateDatabasePassword(): string {
    const length = 32;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    return password;
  }
}
