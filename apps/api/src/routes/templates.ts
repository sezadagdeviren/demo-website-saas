import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import { authenticate as auth } from '../middleware/authMiddleware';

const router = Router();

/**
 * GET /api/templates
 * Tüm template'leri listele
 */
router.get('/', async (req, res) => {
  try {
    const { type, isActive } = req.query;

    const where: any = {};

    if (type) {
      where.type = type;
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const templates = await prisma.template.findMany({
      where,
      select: {
        id: true,
        name: true,
        description: true,
        type: true,
        thumbnailUrl: true,
        price: true,
        currency: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      data: templates,
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({
      success: false,
      error: 'Templates alınamadı',
    });
  }
});

/**
 * GET /api/templates/:id
 * Tek bir template'i getir
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const template = await prisma.template.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        description: true,
        type: true,
        thumbnailUrl: true,
        price: true,
        currency: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!template) {
      return res.status(404).json({
        success: false,
        error: 'Template bulunamadı',
      });
    }

    res.json({
      success: true,
      data: template,
    });
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({
      success: false,
      error: 'Template alınamadı',
    });
  }
});

/**
 * POST /api/templates
 * Yeni template oluştur (Admin only)
 */
router.post('/', auth, async (req, res) => {
  try {
    // TODO: Admin kontrolü ekle
    const {
      name,
      description,
      type,
      thumbnailUrl,
      price,
      currency,
      previewUrl,
      githubRepoUrl,
      features,
      isPremium,
      metadata,
    } = req.body;

    const template = await prisma.template.create({
      data: {
        name,
        description,
        type,
        thumbnailUrl,
        price: price ? parseFloat(price) : null,
        currency: currency || 'TRY',
        previewUrl,
        githubRepoUrl,
        features,
        isPremium: isPremium || false,
        isActive: true,
        metadata: metadata || {},
      },
    });

    res.status(201).json({
      success: true,
      data: template,
    });
  } catch (error) {
    console.error('Error creating template:', error);
    res.status(500).json({
      success: false,
      error: 'Template oluşturulamadı',
    });
  }
});

/**
 * PUT /api/templates/:id
 * Template güncelle (Admin only)
 */
router.put('/:id', auth, async (req, res) => {
  try {
    // TODO: Admin kontrolü ekle
    const { id } = req.params;
    const {
      name,
      description,
      type,
      thumbnailUrl,
      price,
      currency,
      previewUrl,
      githubRepoUrl,
      features,
      isActive,
      isPremium,
      metadata,
    } = req.body;

    const template = await prisma.template.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description && { description }),
        ...(type && { type }),
        ...(thumbnailUrl && { thumbnailUrl }),
        ...(price !== undefined && { price: price ? parseFloat(price) : null }),
        ...(currency && { currency }),
        ...(previewUrl && { previewUrl }),
        ...(githubRepoUrl && { githubRepoUrl }),
        ...(features && { features }),
        ...(isActive !== undefined && { isActive }),
        ...(isPremium !== undefined && { isPremium }),
        ...(metadata && { metadata }),
      },
    });

    res.json({
      success: true,
      data: template,
    });
  } catch (error) {
    console.error('Error updating template:', error);
    res.status(500).json({
      success: false,
      error: 'Template güncellenemedi',
    });
  }
});

/**
 * DELETE /api/templates/:id
 * Template sil (Admin only)
 */
router.delete('/:id', auth, async (req, res) => {
  try {
    // TODO: Admin kontrolü ekle
    const { id } = req.params;

    await prisma.template.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Template silindi',
    });
  } catch (error) {
    console.error('Error deleting template:', error);
    res.status(500).json({
      success: false,
      error: 'Template silinemedi',
    });
  }
});

export default router;

