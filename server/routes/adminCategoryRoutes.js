import express from 'express';
import {
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  assignProductsToCategory
} from '../controllers/categoryController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protectAdmin);

router.get('/', getAdminCategories);
router.post('/', requireRole('super_admin', 'admin', 'editor'), uploadSingleImage, createCategory);
router.put('/:id', requireRole('super_admin', 'admin', 'editor'), uploadSingleImage, updateCategory);
router.delete('/:id', requireRole('super_admin', 'admin'), deleteCategory);
router.post('/:id/assign-products', requireRole('super_admin', 'admin', 'editor'), assignProductsToCategory);

export default router;
