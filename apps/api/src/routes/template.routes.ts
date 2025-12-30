import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { success, error } from '../utils/response';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const { type, isActive } = req.query;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where: any = {};
        if (type) where.type = type;
        if (isActive !== undefined) where.isActive = isActive === 'true';

        const templates = await prisma.template.findMany({
            where,
            orderBy: { name: 'asc' }
        });
        res.json(success(templates));
    } catch (err) {
        res.status(500).json(error('Failed to fetch templates'));
    }
});

router.post('/', async (req, res) => {
    try {
        const { name, description, type, isActive, thumbnailUrl, price, currency } = req.body;
        const template = await prisma.template.create({
            data: {
                name,
                description,
                type,
                isActive: isActive ?? true,
                thumbnailUrl,
                price: price ? parseFloat(price) : null,
                currency: currency || 'TRY'
            }
        });
        res.json(success(template));
    } catch (err) {
        console.error('Error creating template:', err);
        res.status(500).json(error('Failed to create template'));
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { name, description, type, isActive, thumbnailUrl, price, currency } = req.body;
        const template = await prisma.template.update({
            where: { id: req.params.id },
            data: {
                name,
                description,
                type,
                isActive,
                thumbnailUrl,
                price: price !== undefined ? (price ? parseFloat(price) : null) : undefined,
                currency
            }
        });
        res.json(success(template));
    } catch (err) {
        console.error('Error updating template:', err);
        res.status(500).json(error('Failed to update template'));
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await prisma.template.delete({
            where: { id: req.params.id }
        });
        res.json(success({ message: 'Template deleted' }));
    } catch (err) {
        res.status(500).json(error('Failed to delete template'));
    }
});

export default router;
