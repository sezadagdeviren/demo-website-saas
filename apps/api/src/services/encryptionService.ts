import crypto from 'crypto';
import { env } from '@demo-saas/config';

/**
 * Encryption Service
 * Handles encryption and decryption of sensitive data like API keys
 */

// Algorithm and configuration
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;
const TAG_POSITION = SALT_LENGTH + IV_LENGTH;
const ENCRYPTED_POSITION = TAG_POSITION + TAG_LENGTH;

/**
 * Get encryption key from environment
 */
function getEncryptionKey(): Buffer {
    // Use JWT_SECRET as base for encryption key
    const secret = env.JWT_SECRET;

    if (!secret) {
        throw new Error('JWT_SECRET not found in environment variables');
    }

    // Derive a 32-byte key from the secret
    return crypto.scryptSync(secret, 'salt', 32);
}

/**
 * Encrypt sensitive data
 * @param text - Plain text to encrypt
 * @returns Encrypted string with salt, IV, and auth tag
 */
export function encrypt(text: string): string {
    try {
        const key = getEncryptionKey();
        const iv = crypto.randomBytes(IV_LENGTH);
        const salt = crypto.randomBytes(SALT_LENGTH);

        const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

        const encrypted = Buffer.concat([
            cipher.update(text, 'utf8'),
            cipher.final()
        ]);

        const tag = cipher.getAuthTag();

        // Combine salt, iv, tag, and encrypted data
        const result = Buffer.concat([salt, iv, tag, encrypted]);

        return result.toString('base64');
    } catch (error) {
        console.error('Encryption error:', error);
        throw new Error('Failed to encrypt data');
    }
}

/**
 * Decrypt encrypted data
 * @param encryptedData - Encrypted string
 * @returns Decrypted plain text
 */
export function decrypt(encryptedData: string): string {
    try {
        const key = getEncryptionKey();
        const data = Buffer.from(encryptedData, 'base64');

        // Extract components
        const salt = data.subarray(0, SALT_LENGTH);
        const iv = data.subarray(SALT_LENGTH, TAG_POSITION);
        const tag = data.subarray(TAG_POSITION, ENCRYPTED_POSITION);
        const encrypted = data.subarray(ENCRYPTED_POSITION);

        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(tag);

        const decrypted = Buffer.concat([
            decipher.update(encrypted),
            decipher.final()
        ]);

        return decrypted.toString('utf8');
    } catch (error) {
        console.error('Decryption error:', error);
        throw new Error('Failed to decrypt data');
    }
}

/**
 * Hash sensitive data (one-way)
 * Useful for storing data that needs verification but not retrieval
 */
export function hash(data: string): string {
    return crypto
        .createHash('sha256')
        .update(data)
        .digest('hex');
}

/**
 * Compare hashed data
 */
export function compareHash(data: string, hashedData: string): boolean {
    const dataHash = hash(data);
    return crypto.timingSafeEqual(
        Buffer.from(dataHash),
        Buffer.from(hashedData)
    );
}

/**
 * Generate a secure random token
 */
export function generateToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
}

/**
 * Encrypt API keys specifically
 */
export function encryptApiKey(apiKey: string): string {
    return encrypt(apiKey);
}

/**
 * Decrypt API keys specifically
 */
export function decryptApiKey(encryptedApiKey: string): string {
    return decrypt(encryptedApiKey);
}

export const EncryptionService = {
    encrypt,
    decrypt,
    hash,
    compareHash,
    generateToken,
    encryptApiKey,
    decryptApiKey
};

// Singleton instance for convenience
export const encryptionService = EncryptionService;
