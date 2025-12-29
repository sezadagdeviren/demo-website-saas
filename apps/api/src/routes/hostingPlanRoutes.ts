
import { Router, Request, Response } from 'express';
import { prisma } from '@demo-saas/database';
import { z } from 'zod';
import { authenticate, requireSuperAdmin } from '../middleware/authMiddleware';

const router = Router();

// Validation schema for creating/updating plans
const planSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().optional(),
    price: z.number().min(0, "Price must be positive"),
    currency: z.string().default("TRY"),
    cpu: z.string().optional(),
    ram: z.string().optional(),
    disk: z.string().optional(),
    features: z.record(z.any()), // flexible json object
    isActive: z.boolean().optional().default(true),
});

/**
 * @route   GET /api/v1/hosting-plans
 * @desc    List all active hosting plans (Public)
 * @access  Public
 */
router.get('/', async (req: Request, res: Response) => {
    try {
        const plans = await prisma.hostingPlan.findMany({
            where: { isActive: true },
            orderBy: { price: 'asc' },
        });

        res.json({
            status: 'success',
            data: plans,
        });
    } catch (error) {
        console.error('Error fetching hosting plans:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch hosting plans' });
    }
});

/**
 * @route   POST /api/v1/hosting-plans
 * @desc    Create a new hosting plan
 * @access  Super Admin
 */
router.post('/', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const validated = planSchema.parse(req.body);

        const plan = await prisma.hostingPlan.create({
            data: validated,
        });

        res.status(201).json({
            status: 'success',
            data: plan,
            message: 'Hosting plan created successfully',
        });
    } catch (error: any) {
        console.error('Error creating hosting plan:', error);
        res.status(400).json({ status: 'error', message: error.message || 'Failed to create plan' });
    }
});

/**
 * @route   PUT /api/v1/hosting-plans/:id
 * @desc    Update a hosting plan
 * @access  Super Admin
 */
router.put('/:id', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const validated = planSchema.partial().parse(req.body);

        const plan = await prisma.hostingPlan.update({
            where: { id },
            data: validated,
        });

        res.json({
            status: 'success',
            data: plan,
            message: 'Hosting plan updated successfully',
        });
    } catch (error: any) {
        console.error('Error updating hosting plan:', error);
        res.status(400).json({ status: 'error', message: error.message || 'Failed to update plan' });
    }
});

/**
 * @route   DELETE /api/v1/hosting-plans/:id
 * @desc    Delete (soft delete) a hosting plan
 * @access  Super Admin
 */
router.delete('/:id', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // Perform soft delete by setting isActive to false
        // Or hard delete if preferred, but soft delete is safer for maintaining history
        const plan = await prisma.hostingPlan.update({
            where: { id },
            data: { isActive: false }
        });

        res.json({
            status: 'success',
            message: 'Hosting plan deactivated successfully',
        });
    } catch (error: any) {
        console.error('Error deleting hosting plan:', error);
        res.status(500).json({ status: 'error', message: 'Failed to delete plan' });
    }
});

export default router;
