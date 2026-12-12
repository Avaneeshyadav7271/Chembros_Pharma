import express from 'express';
import { body } from 'express-validator';
import {
  submitInquiry,
  getAdminInquiries,
  getAdminInquiryById,
  downloadInquiryAttachment,
  deleteInquiry
} from '../controllers/inquiryController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';
import { inquiryLimiter } from '../middleware/rateLimitMiddleware.js';
import { uploadInquiryAttachment, verifyUploadedSignatures } from '../middleware/uploadMiddleware.js';
import { validateObjectId } from '../middleware/securityMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post(
  '/',
  inquiryLimiter,
  uploadInquiryAttachment,
  verifyUploadedSignatures,
  [
    body('fullName').isString().trim().isLength({ min: 1, max: 150 }).withMessage('Full name is required.'),
    body('email').isString().trim().isEmail().withMessage('Valid business email is required.'),
    body('type').optional().isIn(['contact', 'quote']).withMessage('Invalid inquiry type.'),
    body('companyName').optional().isString().trim().isLength({ max: 180 }),
    body('phone').optional().isString().trim().isLength({ max: 40 }),
    body('subject').optional().isString().trim().isLength({ max: 250 }),
    body('product').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid product reference.'),
    body('productName').optional().isString().trim().isLength({ max: 250 }),
    body('requiredQuantity').optional().isString().trim().isLength({ max: 120 }),
    body('projectRequirements').optional().isString().trim().isLength({ max: 4000 }),
    body('message').optional().isString().trim().isLength({ max: 4000 }),
    body('language').optional().isIn(['en', 'fr', 'zh'])
  ],
  validateRequest,
  submitInquiry
);

router.get('/', protectAdmin, requireRole('super_admin', 'admin'), getAdminInquiries);
router.get('/:id', protectAdmin, requireRole('super_admin', 'admin'), validateObjectId('id'), getAdminInquiryById);
router.get(
  '/:id/attachment',
  protectAdmin,
  requireRole('super_admin', 'admin'),
  validateObjectId('id'),
  downloadInquiryAttachment
);
router.delete('/:id', protectAdmin, requireRole('super_admin', 'admin'), validateObjectId('id'), deleteInquiry);

export default router;
