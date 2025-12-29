import { Router } from 'express';
import { identifyTenant, requireTenant } from '../middleware/tenantMiddleware';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// Identify tenant by domain/subdomain
router.use(identifyTenant);

/**
 * @route   GET /api/v1/store/products
 * @desc    Get all products for the current tenant's site
 * @access  Public (Tenant identified by domain)
 */
router.get('/products', requireTenant, async (req, res, next) => {
    try {
        const products = await req.tenantDb!.getProducts();
        res.json({
            status: 'success',
            data: products,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/v1/store/products/:sku
 * @desc    Get product by SKU
 * @access  Public
 */
router.get('/products/:sku', requireTenant, async (req, res, next) => {
    try {
        const { sku } = req.params;
        const product = await req.tenantDb!.getProductBySku(sku);

        if (!product) {
            return next(new AppError('Product not found', 404));
        }

        res.json({
            status: 'success',
            data: product,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/v1/store/blog-posts
 * @desc    Get all blog posts for the current tenant's site
 * @access  Public
 */
router.get('/blog-posts', requireTenant, async (req, res, next) => {
    try {
        const posts = await req.tenantMongo!.getBlogPosts();
        res.json({
            status: 'success',
            data: posts,
        });
    } catch (error) {
        next(error);
    }
});

export default router;
