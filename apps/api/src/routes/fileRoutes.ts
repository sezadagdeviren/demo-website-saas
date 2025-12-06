import { Router } from 'express';
import {
  uploadFiles,
  uploadMiddleware,
  listFiles,
  deleteFile,
  createDirectory,
  getFile,
  getSignedUrl
} from '../controllers/fileController';
import { authenticate as requireAuth, checkTenantAccess as validateTenantAccess } from '../middleware/authMiddleware';

const router = Router({ mergeParams: true });

// Apply authentication middleware to all routes
router.use(requireAuth);

// Apply tenant access validation middleware to all routes
router.use(validateTenantAccess);

// File routes
router.post('/upload', uploadMiddleware, uploadFiles);
router.get('/', listFiles);
router.get('/:fileId', getFile);
router.delete('/:fileId', deleteFile);
router.post('/directory', createDirectory);
router.get('/signed-url', getSignedUrl);

export default router;
