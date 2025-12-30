import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { success, error } from '../utils/response';
import { cloudflareService } from '../services/cloudflareService';

const router = Router();

/**
 * Domain kullanılabilirlik kontrolü (Mock/Basic)
 */
router.get('/check', async (req, res) => {
    try {
        const { domain } = req.query;
        if (!domain) return res.status(400).json(error('Domain name is required'));

        const existing = await prisma.domain.findUnique({ where: { domain: domain as string } });

        if (existing) {
            return res.json(success({ available: false, message: 'Bu domain zaten kayıtlı.' }));
        }

        // Burada gerçek WHOIS sorgusu da eklenebilir
        res.json(success({ available: true, message: 'Domain müsait.' }));
    } catch (err) {
        res.status(500).json(error('Domain check failed'));
    }
});

router.get('/:siteId/domains', async (req, res) => {
    try {
        const domains = await prisma.domain.findMany({
            where: { siteId: req.params.siteId }
        });
        res.json(success(domains));
    } catch (err) {
        res.status(500).json(error('Failed to fetch domains'));
    }
});

router.post('/:siteId/domains', async (req, res) => {
    try {
        const { domain } = req.body;
        if (!domain) return res.status(400).json(error('Domain name is required'));

        const existing = await prisma.domain.findUnique({ where: { domain } });
        if (existing) return res.status(400).json(error('Domain already in use'));

        const newDomain = await prisma.domain.create({
            data: {
                siteId: req.params.siteId,
                domain,
                status: 'PENDING'
            }
        });
        res.json(success(newDomain));
    } catch (err) {
        console.error('Error adding domain:', err);
        res.status(500).json(error('Failed to add domain'));
    }
});

router.delete('/:siteId/domains/:domainId', async (req, res) => {
    try {
        const domainRecord = await prisma.domain.findUnique({
            where: { id: req.params.domainId }
        });

        if (domainRecord) {
            // Cloudflare tünelinden de kaldır
            await cloudflareService.removeDomainFromTunnel(domainRecord.domain).catch(console.error);
        }

        await prisma.domain.delete({
            where: { id: req.params.domainId }
        });
        res.json(success({ message: 'Domain removed' }));
    } catch (err) {
        res.status(500).json(error('Failed to remove domain'));
    }
});

router.post('/:siteId/domains/:domainId/verify', async (req, res) => {
    try {
        const domain = await prisma.domain.update({
            where: { id: req.params.domainId },
            data: {
                status: 'ACTIVE',
                verifiedAt: new Date()
            }
        });

        // 🚀 OTOMASYON: Cloudflare Tüneline Ekle
        console.log(`🚀 Automating Cloudflare Tunnel for: ${domain.domain}`);
        await cloudflareService.addDomainToTunnel(domain.domain);

        // Eğer sitenin başka aktif domaini yoksa bunu otomatik önizleme URL'si yap
        const otherActiveDomains = await prisma.domain.count({
            where: { siteId: req.params.siteId, status: 'ACTIVE', id: { not: domain.id } }
        });

        if (otherActiveDomains === 0) {
            await prisma.site.update({
                where: { id: req.params.siteId },
                data: { deploymentUrl: `https://${domain.domain}` }
            });
        }

        res.json(success(domain));
    } catch (err: any) {
        console.error('❌ Cloudflare automation error:', err);
        res.status(500).json(error(`Verification completed but Cloudflare automation failed: ${err.message}`));
    }
});

// Primary Domain Ayarlama
router.patch('/:siteId/domains/:domainId/primary', async (req, res) => {
    try {
        const { siteId, domainId } = req.params;

        // 1. Önce bu siteye ait tüm domainlerin primary işaretini kaldır
        await prisma.domain.updateMany({
            where: { siteId },
            data: { isPrimary: false }
        });

        // 2. Seçilen domaini primary yap
        const domain = await prisma.domain.update({
            where: { id: domainId },
            data: { isPrimary: true }
        });

        // 3. Sitenin deploymentUrl (önizleme) adresini güncelle
        await prisma.site.update({
            where: { id: siteId },
            data: { deploymentUrl: `https://${domain.domain}` }
        });

        res.json(success({ message: 'Primary domain updated', domain }));
    } catch (err) {
        console.error('Failed to update primary domain:', err);
        res.status(500).json(error('Failed to update primary domain'));
    }
});

export default router;
