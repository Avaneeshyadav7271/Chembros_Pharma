import express from 'express';
import {
  getAdminInquiries,
  getAdminInquiryById,
  updateInquiry,
  deleteInquiry
} from '../controllers/inquiryController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectAdmin);

router.get('/', getAdminInquiries);
router.get('/:id', getAdminInquiryById);
router.patch('/:id', requireRole('super_admin', 'admin', 'editor'), updateInquiry);
router.delete('/:id', requireRole('super_admin', 'admin'), deleteInquiry);

export default router;
