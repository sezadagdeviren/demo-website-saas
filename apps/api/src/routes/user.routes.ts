import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { success, error } from '../utils/response';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const [users, totalCount] = await Promise.all([
            prisma.user.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            prisma.user.count()
        ]);

        res.json(success({
            users,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit)
            }
        }));
    } catch (err) {
        res.status(500).json(error('Failed to fetch users'));
    }
});

export default router;
