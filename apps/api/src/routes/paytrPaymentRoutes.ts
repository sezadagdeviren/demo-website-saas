import { Router, Request as ExpressRequest, Response } from 'express';
import { z } from 'zod';
import { paytrPaymentService } from '../services/paytrPaymentService';
import { authenticate, requireAdmin, AuthenticatedRequest } from '../middleware/authMiddleware';
import { prisma } from '@demo-saas/database';


const router = Router();

// Validation schemas
const createPaymentSchema = z.object({
    siteId: z.string().min(1, 'Site ID is required').optional(),
    templateId: z.string().optional(),
    hostingPlanId: z.string().optional(),
    subscriptionId: z.string().optional(),
    amount: z.number().positive('Amount must be positive'),
    currency: z.string().default('TRY'),
    description: z.string().optional(),
    userEmail: z.string().email('Valid email required'),
    userName: z.string().min(1, 'User name is required'),
    userPhone: z.string().optional(),
    userAddress: z.string().optional(),
    metadata: z.record(z.any()).optional(),
});

/**
 * @route   POST /api/v1/payments
 * @desc    Create a new payment and get PayTR iframe token
 * @access  Authenticated
 */
router.post('/', authenticate, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const validated = createPaymentSchema.parse(req.body);
        const userIp = req.ip || req.socket.remoteAddress || '127.0.0.1';

        // Check for userId and inject it if available (from auth middleware)
        const userId = req.userId!;

        const result = await paytrPaymentService.createPayment({
            siteId: validated.siteId,
            templateId: validated.templateId,
            hostingPlanId: validated.hostingPlanId,
            subscriptionId: validated.subscriptionId,
            amount: validated.amount,
            currency: validated.currency,
            description: validated.description,
            userEmail: validated.userEmail,
            userName: validated.userName,
            userPhone: validated.userPhone,
            userAddress: validated.userAddress,
            userId,
            metadata: validated.metadata,
        }, userIp);

        res.status(201).json({
            status: 'success',
            message: 'Payment created successfully',
            data: result,
        });
    } catch (error: any) {
        console.error('Create payment error:', error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation error',
                errors: error.errors,
            });
        }

        res.status(400).json({
            status: 'error',
            message: error.message || 'Failed to create payment',
        });
    }
});

/**
 * @route   POST /api/v1/payments/paytr/callback
 * @desc    Handle PayTR IPN callback
 * @access  Public (PayTR webhook)
 */
router.post('/paytr/callback', async (req: ExpressRequest, res: Response) => {
    try {
        const callbackData = req.body;

        const success = await paytrPaymentService.handlePayTRCallback(callbackData);

        if (success) {
            res.send('OK');
        } else {
            res.status(400).send('FAILED');
        }
    } catch (error: any) {
        console.error('PayTR callback error:', error);
        res.status(500).send('ERROR');
    }
});

/**
 * @route   GET /api/v1/payments/:id
 * @desc    Get payment details
 * @access  Authenticated
 */
router.get('/:id', authenticate, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;

        const payment = await paytrPaymentService.getPayment(id);

        if (!payment) {
            return res.status(404).json({
                status: 'error',
                message: 'Payment not found',
            });
        }

        res.json({
            status: 'success',
            data: payment,
        });
    } catch (error: any) {
        console.error('Get payment error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to get payment',
        });
    }
});

/**
 * @route   GET /api/v1/payments/user/:userId
 * @desc    List payments for a user
 * @access  Authenticated
 */
router.get('/user/:userId', authenticate, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { userId } = req.params;
        const { page = '1', limit = '20' } = req.query;

        // Ensure user can only see their own payments or is admin
        const authenticatedUserId = req.userId;
        const userRole = req.userRole;

        if (authenticatedUserId !== userId && userRole !== 'SUPER_ADMIN' && userRole !== 'ADMIN') {
            return res.status(403).json({
                status: 'error',
                message: 'Access denied',
            });
        }

        const result = await paytrPaymentService.listUserPayments(
            userId,
            Number(page),
            Number(limit)
        );

        res.json({
            status: 'success',
            data: result,
        });
    } catch (error: any) {
        console.error('List user payments error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to list payments',
        });
    }
});

/**
 * @route   GET /api/v1/payments
 * @desc    List all payments (Super Admin only)
 * @access  Super Admin
 */
router.get('/', authenticate, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { status, page = '1', limit = '20' } = req.query;

        const result = await paytrPaymentService.listAllPayments({
            status: status as any,
            page: Number(page),
            limit: Number(limit),
        });

        res.json({
            status: 'success',
            data: result,
        });
    } catch (error: any) {
        console.error('List all payments error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to list payments',
        });
    }
});

/**
 * @route   GET /api/v1/payments/stats
 * @desc    Get payment statistics
 * @access  Authenticated
 */
router.get('/stats/overview', authenticate, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { userId } = req.query;

        const stats = await paytrPaymentService.getPaymentStats(
            userId as string | undefined
        );

        res.json({
            status: 'success',
            data: stats,
        });
    } catch (error: any) {
        console.error('Get payment stats error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to get payment statistics',
        });
    }
});

/**
 * @route   POST /api/v1/paytr-payments/:id/simulate-success
 * @desc    Simulate a successful payment (Internal/Test only)
 * @access  Admin
 */
router.post('/:id/simulate-success', authenticate, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { id } = req.params;

        const payment = await prisma.payment.findUnique({
            where: { id },
            include: { site: true }
        });

        if (!payment) {
            return res.status(404).json({ status: 'error', message: 'Payment not found' });
        }

        // 1. Mark as completed
        await paytrPaymentService.markPaymentAsCompleted(id, {
            transactionId: `SIM-${Date.now()}`,
            metadata: {
                ...((payment.metadata as any) || {}),
                simulation: true
            }
        });

        // 2. Re-fetch or use original if it has all needed info
        const updatedPayment = await prisma.payment.findUnique({
            where: { id },
            include: { site: true }
        });

        // 3. Trigger activation (This will create the site if it's missing)
        // We need to cast updatedPayment to any or ensure it matches what activateSiteAfterPayment expects
        await (paytrPaymentService as any).activateSiteAfterPayment(updatedPayment?.siteId, updatedPayment);

        res.json({
            status: 'success',
            message: 'Payment simulation successful. Site provisioning triggered.',
            data: updatedPayment
        });
    } catch (error: any) {
        console.error('Simulation error:', error);
        res.status(500).json({ status: 'error', message: error.message });
    }
});

export default router;
