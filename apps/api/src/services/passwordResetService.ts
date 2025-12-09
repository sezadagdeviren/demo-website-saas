import { prisma } from '@demo-saas/database';
import { hash } from 'bcryptjs';
import { EncryptionService } from './encryptionService';

/**
 * Password Reset Service
 * Handles password reset token generation, validation, and password update
 */

interface PasswordResetToken {
    id: string;
    userId: string;
    token: string;
    expiresAt: Date;
}

/**
 * Generate a password reset token for a user
 * @param email - User's email address
 * @returns Reset token and expiration time
 */
export async function generatePasswordResetToken(email: string): Promise<{
    token: string;
    expiresAt: Date;
} | null> {
    // Find user by email
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        // Return null to prevent email enumeration
        return null;
    }

    // Generate secure random token
    const token = EncryptionService.generateToken(32);

    // Token expires in 1 hour
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    // Store token in database (you'll need to create this model)
    // For now, we'll use a simple in-memory store or Redis
    // TODO: Add PasswordResetToken model to Prisma schema

    // Store in session table temporarily as a workaround
    await prisma.session.create({
        data: {
            userId: user.id,
            token: `reset_${token}`, // Prefix to distinguish from auth tokens
            expiresAt,
        },
    });

    return { token, expiresAt };
}

/**
 * Validate password reset token
 * @param token - Reset token
 * @returns User ID if valid, null otherwise
 */
export async function validatePasswordResetToken(token: string): Promise<string | null> {
    const prefixedToken = `reset_${token}`;

    const session = await prisma.session.findFirst({
        where: {
            token: prefixedToken,
            expiresAt: {
                gt: new Date(), // Token not expired
            },
        },
    });

    if (!session) {
        return null;
    }

    return session.userId;
}

/**
 * Reset user password using token
 * @param token - Reset token
 * @param newPassword - New password
 * @returns Success status
 */
export async function resetPassword(token: string, newPassword: string): Promise<boolean> {
    // Validate token
    const userId = await validatePasswordResetToken(token);

    if (!userId) {
        return false;
    }

    // Hash new password
    const hashedPassword = await hash(newPassword, 10);

    // Update user password
    await prisma.user.update({
        where: { id: userId },
        data: { password: hashedPassword },
    });

    // Delete used token
    const prefixedToken = `reset_${token}`;
    await prisma.session.deleteMany({
        where: { token: prefixedToken },
    });

    // Invalidate all existing sessions for security
    await prisma.session.deleteMany({
        where: {
            userId,
            token: {
                not: prefixedToken, // Don't delete the reset token again
            },
        },
    });

    return true;
}

/**
 * Send password reset email
 * NOTE: This is a placeholder. Implement actual email service integration
 * @param email - User's email
 * @param token - Reset token
 */
export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
    // TODO: Integrate with email service (nodemailer, SendGrid, etc.)

    const resetUrl = `${process.env.APP_URL}/reset-password?token=${token}`;

    console.log('='.repeat(60));
    console.log('PASSWORD RESET EMAIL (Development Mode)');
    console.log('='.repeat(60));
    console.log(`To: ${email}`);
    console.log(`Reset URL: ${resetUrl}`);
    console.log('='.repeat(60));

    // When email service is ready, replace with:
    /*
    await emailService.send({
        to: email,
        subject: 'Password Reset Request',
        template: 'password-reset',
        data: {
            resetUrl,
            expiresIn: '1 hour'
        }
    });
    */
}

/**
 * Request password reset (complete flow)
 * @param email - User's email
 * @returns Success status
 */
export async function requestPasswordReset(email: string): Promise<boolean> {
    const result = await generatePasswordResetToken(email);

    if (!result) {
        // Still return true to prevent email enumeration
        return true;
    }

    await sendPasswordResetEmail(email, result.token);

    return true;
}

export const PasswordResetService = {
    generatePasswordResetToken,
    validatePasswordResetToken,
    resetPassword,
    sendPasswordResetEmail,
    requestPasswordReset,
};
