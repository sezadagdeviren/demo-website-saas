import { Request, Response } from 'express';
import { prisma } from '@demo-saas/database';
import { z } from 'zod';

const domainSchema = z.object({
    domain: z.string().min(3).regex(/^[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,5}$/i, 'Invalid domain format'),
});

/**
 * GET /api/v1/sites/:id/customization/domains
 */
export const getDomains = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const domains = await prisma.domain.findMany({
            where: { siteId: id },
            orderBy: { isPrimary: 'desc' },
        });

        res.json({ status: 'success', data: domains });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch domains' });
    }
};

/**
 * POST /api/v1/sites/:id/customization/domains
 */
export const addDomain = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const validation = domainSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({ status: 'error', message: 'Validation failed', errors: validation.error.errors });
        }

        const domainName = validation.data.domain.toLowerCase();

        // Check if domain already exists
        const existing = await prisma.domain.findUnique({ where: { domain: domainName } });
        if (existing) {
            return res.status(400).json({ status: 'error', message: 'This domain is already registered to a site.' });
        }

        const domain = await prisma.domain.create({
            data: {
                siteId: id,
                domain: domainName,
                status: 'PENDING',
                dnsRecords: {
                    type: 'CNAME',
                    host: '@',
                    value: 'cname.demosaas.com', // Example value
                }
            }
        });

        res.json({ status: 'success', data: domain, message: 'Domain added successfully. Please verify DNS records.' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to add domain' });
    }
};

/**
 * DELETE /api/v1/sites/:id/customization/domains/:domainId
 */
export const deleteDomain = async (req: Request, res: Response) => {
    try {
        const { id, domainId } = req.params;

        await prisma.domain.delete({
            where: { id: domainId, siteId: id }
        });

        res.json({ status: 'success', message: 'Domain removed successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to remove domain' });
    }
};

/**
 * POST /api/v1/sites/:id/customization/domains/:domainId/verify
 */
export const verifyDomain = async (req: Request, res: Response) => {
    try {
        const { domainId } = req.params;

        // In a real app, you would use dns.resolveCname or similar here
        // For this demo, we'll just mock a success after a delay

        const domain = await prisma.domain.update({
            where: { id: domainId },
            data: {
                dnsVerified: true,
                status: 'ACTIVE',
                verifiedAt: new Date(),
            }
        });

        res.json({ status: 'success', data: domain, message: 'Domain verified successfully!' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to verify domain' });
    }
};
