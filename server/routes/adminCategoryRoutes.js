import express from 'express';
import { body } from 'express-validator';
import {
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  assignProductsToCategory
} from '../controllers/categoryController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';
import { uploadSingleImage, verifyUploadedSignatures } from '../middleware/uploadMiddleware.js';
import { validateObjectId } from '../middleware/securityMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protectAdmin);
router.use(requireRole('super_admin', 'admin'));

router.get('/', getAdminCategories);
router.post('/', uploadSingleImage, verifyUploadedSignatures, createCategory);
router.put('/:id', validateObjectId('id'), uploadSingleImage, verifyUploadedSignatures, updateCategory);
router.delete('/:id', validateObjectId('id'), deleteCategory);
router.post(
  '/:id/assign-products',
  validateObjectId('id'),
  [body('productIds').isArray({ min: 1 }).withMessage('Provide at least one product ID.')],
  validateRequest,
  assignProductsToCategory
);

export default router;
