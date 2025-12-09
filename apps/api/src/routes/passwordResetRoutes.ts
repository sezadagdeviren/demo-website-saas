import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PasswordResetService } from '../services/passwordResetService';

const router = Router();

// Validation schemas
const requestResetSchema = z.object({
    email: z.string().email('Invalid email address'),
});

const resetPasswordSchema = z.object({
    token: z.string().min(1, 'Token is required'),
    password: z.string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
});

/**
 * POST /api/v1/auth/request-password-reset
 * Request a password reset email
 */
router.post('/request-password-reset', async (req: Request, res: Response) => {
    try {
        const validationResult = requestResetSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validationResult.error.errors,
            });
        }

        const { email } = validationResult.data;

        await PasswordResetService.requestPasswordReset(email);

        // Always return success to prevent email enumeration
        res.json({
            status: 'success',
            message: 'If an account exists with this email, a password reset link has been sent.',
        });
    } catch (error) {
        console.error('Password reset request error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to process password reset request',
        });
    }
});

/**
 * POST /api/v1/auth/reset-password
 * Reset password using token
 */
router.post('/reset-password', async (req: Request, res: Response) => {
    try {
        const validationResult = resetPasswordSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validationResult.error.errors,
            });
        }

        const { token, password } = validationResult.data;

        const success = await PasswordResetService.resetPassword(token, password);

        if (!success) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid or expired reset token',
            });
        }

        res.json({
            status: 'success',
            message: 'Password reset successful. You can now login with your new password.',
        });
    } catch (error) {
        console.error('Password reset error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to reset password',
        });
    }
});

/**
 * GET /api/v1/auth/validate-reset-token/:token
 * Validate a password reset token
 */
router.get('/validate-reset-token/:token', async (req: Request, res: Response) => {
    try {
        const { token } = req.params;

        const userId = await PasswordResetService.validatePasswordResetToken(token);

        if (!userId) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid or expired reset token',
                valid: false,
            });
        }

        res.json({
            status: 'success',
            message: 'Token is valid',
            valid: true,
        });
    } catch (error) {
        console.error('Token validation error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to validate token',
            valid: false,
        });
    }
});

export default router;
