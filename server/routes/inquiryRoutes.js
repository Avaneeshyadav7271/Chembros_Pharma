import express from 'express';
import { body } from 'express-validator';
import { submitInquiry } from '../controllers/inquiryController.js';
import { inquiryLimiter } from '../middleware/rateLimitMiddleware.js';
import { uploadInquiryAttachment } from '../middleware/uploadMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post(
  '/',
  inquiryLimiter,
  uploadInquiryAttachment,
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid business email is required'),
    body('type').optional().isIn(['contact', 'quote']).withMessage('Invalid inquiry type')
  ],
  validateRequest,
  submitInquiry
);

export default router;
