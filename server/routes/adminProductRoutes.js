import express from 'express';
import {
  getAdminProducts,
  getAdminProductById,
  createProduct,
  updateProduct,
  updateProductStatus,
  deleteProduct
} from '../controllers/productController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';
import { uploadProductAssets } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protectAdmin);

router.get('/', getAdminProducts);
router.get('/:id', getAdminProductById);
router.post('/', requireRole('super_admin', 'admin', 'editor'), uploadProductAssets, createProduct);
router.put('/:id', requireRole('super_admin', 'admin', 'editor'), uploadProductAssets, updateProduct);
router.patch('/:id/status', requireRole('super_admin', 'admin', 'editor'), updateProductStatus);
router.delete('/:id', requireRole('super_admin', 'admin'), deleteProduct);

export default router;
