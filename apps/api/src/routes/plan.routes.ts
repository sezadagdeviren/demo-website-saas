import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { success, error } from '../utils/response';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const plans = await prisma.plan.findMany();
        res.json(success(plans));
    } catch (err) {
        res.status(500).json(error('Failed to fetch plans'));
    }
});

export default router;
