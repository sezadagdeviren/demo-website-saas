import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '@demo-saas/database';
import { domainService } from '../services/domainService';
import { authenticate, requireSuperAdmin } from '../middleware/authMiddleware';

const router = Router();

// Validation schemas
const addDomainSchema = z.object({
    siteId: z.string().min(1, 'Site ID is required'),
    domain: z.string().min(3, 'Domain must be at least 3 characters').regex(
        /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i,
        'Invalid domain format'
    ),
    isPrimary: z.boolean().optional().default(false),
});

const checkDomainSchema = z.object({
    domain: z.string().min(3, 'Domain must be at least 3 characters').regex(
        /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i,
        'Invalid domain format'
    ),
});

/**
 * @route   GET /api/v1/domains/check
 * @desc    Check domain availability
 * @access  Public (or authenticated)
 */
router.get('/check', async (req: Request, res: Response) => {
    try {
        const { domain } = req.query;

        if (!domain || typeof domain !== 'string') {
            return res.status(400).json({
                status: 'error',
                message: 'Domain parameter is required',
            });
        }

        const result = await domainService.checkAvailability(domain);

        res.json({
            status: 'success',
            data: result,
        });
    } catch (error: any) {
        console.error('Check domain availability error:', error);
        res.status(400).json({
            status: 'error',
            message: error.message || 'Failed to check domain availability',
        });
    }
});

/**
 * @route   POST /api/v1/domains
 * @desc    Add a custom domain to a site
 * @access  Authenticated (Site Owner or Super Admin)
 */
router.post('/', authenticate, async (req: Request, res: Response) => {
    try {
        const validated = addDomainSchema.parse(req.body);

        // TODO: Check if user has permission for this site
        // For now, allow all authenticated users

        const result = await domainService.addDomain(validated);

        res.status(201).json({
            status: 'success',
            message: 'Domain added successfully. Please configure your DNS records.',
            data: result,
        });
    } catch (error: any) {
        console.error('Add domain error:', error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation error',
                errors: error.errors,
            });
        }

        res.status(400).json({
            status: 'error',
            message: error.message || 'Failed to add domain',
        });
    }
});

/**
 * @route   GET /api/v1/domains/:id/verify
 * @desc    Verify domain DNS configuration
 * @access  Authenticated
 */
router.get('/:id/verify', authenticate, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const result = await domainService.verifyDomain(id);

        res.json({
            status: 'success',
            data: result,
        });
    } catch (error: any) {
        console.error('Verify domain error:', error);

        res.status(400).json({
            status: 'error',
            message: error.message || 'Failed to verify domain',
        });
    }
});

/**
 * @route   POST /api/v1/domains/:id/ssl
 * @desc    Setup SSL for domain
 * @access  Authenticated
 */
router.post('/:id/ssl', authenticate, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const result = await domainService.setupSSL(id);

        res.json({
            status: 'success',
            message: 'SSL setup completed',
            data: result,
        });
    } catch (error: any) {
        console.error('Setup SSL error:', error);

        res.status(400).json({
            status: 'error',
            message: error.message || 'Failed to setup SSL',
        });
    }
});

/**
 * @route   GET /api/v1/domains/site/:siteId
 * @desc    List all domains for a site
 * @access  Authenticated
 */
router.get('/site/:siteId', authenticate, async (req: Request, res: Response) => {
    try {
        const { siteId } = req.params;

        const domains = await domainService.listSiteDomains(siteId);

        res.json({
            status: 'success',
            data: domains,
        });
    } catch (error: any) {
        console.error('List domains error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to list domains',
        });
    }
});

/**
 * @route   GET /api/v1/domains/:id
 * @desc    Get domain details
 * @access  Authenticated
 */
router.get('/:id', authenticate, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const domain = await domainService.getDomain(id);

        if (!domain) {
            return res.status(404).json({
                status: 'error',
                message: 'Domain not found',
            });
        }

        res.json({
            status: 'success',
            data: domain,
        });
    } catch (error: any) {
        console.error('Get domain error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to get domain',
        });
    }
});

/**
 * @route   DELETE /api/v1/domains/:id
 * @desc    Remove a domain
 * @access  Authenticated (Site Owner or Super Admin)
 */
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // TODO: Check if user has permission for this domain

        const result = await domainService.removeDomain(id);

        res.json({
            status: 'success',
            message: 'Domain removed successfully',
            data: result,
        });
    } catch (error: any) {
        console.error('Remove domain error:', error);

        res.status(400).json({
            status: 'error',
            message: error.message || 'Failed to remove domain',
        });
    }
});

/**
 * @route   GET /api/v1/domains
 * @desc    List all domains (Super Admin only)
 * @access  Super Admin
 */
router.get('/', authenticate, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
        const { page = 1, limit = 20, status } = req.query;

        const where: any = {};
        if (status) {
            where.status = status;
        }

        const [domains, total] = await Promise.all([
            prisma.domain.findMany({
                where,
                include: {
                    site: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    companyName: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip: (Number(page) - 1) * Number(limit),
                take: Number(limit),
            }),
            prisma.domain.count({ where }),
        ]);

        res.json({
            status: 'success',
            data: {
                domains,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    totalCount: total,
                    totalPages: Math.ceil(total / Number(limit)),
                },
            },
        });
    } catch (error: any) {
        console.error('List all domains error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to list domains',
        });
    }
});

export default router;
