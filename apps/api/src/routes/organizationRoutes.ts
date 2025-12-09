
import { Router, Request, Response } from 'express';
import { prisma } from '@demo-saas/database';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

/**
 * @route   GET /api/v1/organizations
 * @desc    Get all organizations for the authenticated user
 * @access  Private
 */
router.get('/', authenticate, async (req: Request, res: Response) => {
    try {
        const userId = req.userId; // Correctly accessing userId from augmented Request

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'User not authenticated' });
        }

        const organizationUsers = await prisma.organizationUser.findMany({
            where: { userId },
            include: {
                organization: true,
            },
        });

        const organizations = organizationUsers.map(ou => ({
            ...ou.organization,
            role: ou.role, // Include the user's role in that organization
        }));

        res.json({
            status: 'success',
            data: organizations,
        });
    } catch (error) {
        console.error('Error fetching organizations:', error); // Better logging
        res.status(500).json({ status: 'error', message: 'Failed to fetch organizations' });
    }
});

export default router;
