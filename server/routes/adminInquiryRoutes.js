import express from 'express';
import {
  getAdminInquiries,
  getAdminInquiryById,
  downloadInquiryAttachment,
  deleteInquiry
} from '../controllers/inquiryController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/securityMiddleware.js';

const router = express.Router();

router.use(protectAdmin);
router.use(requireRole('super_admin', 'admin'));

router.get('/', getAdminInquiries);
router.get('/:id', validateObjectId('id'), getAdminInquiryById);
router.get('/:id/attachment', validateObjectId('id'), downloadInquiryAttachment);
router.delete('/:id', validateObjectId('id'), deleteInquiry);

export default router;
