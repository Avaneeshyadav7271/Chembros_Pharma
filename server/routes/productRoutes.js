import express from 'express';
import {
  getPublicProducts,
  getPublicProductById,
  getPublicProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';
import { uploadProductAssets, verifyUploadedSignatures } from '../middleware/uploadMiddleware.js';
import { validateObjectId } from '../middleware/securityMiddleware.js';

const router = express.Router();

router.get('/', getPublicProducts);
router.get('/slug/:slug', getPublicProductBySlug);
router.get('/:id', validateObjectId('id'), getPublicProductById);

router.post(
  '/',
  protectAdmin,
  requireRole('super_admin', 'admin'),
  uploadProductAssets,
  verifyUploadedSignatures,
  createProduct
);

router.put(
  '/:id',
  protectAdmin,
  requireRole('super_admin', 'admin'),
  validateObjectId('id'),
  uploadProductAssets,
  verifyUploadedSignatures,
  updateProduct
);

router.delete(
  '/:id',
  protectAdmin,
  requireRole('super_admin', 'admin'),
  validateObjectId('id'),
  deleteProduct
);

export default router;
