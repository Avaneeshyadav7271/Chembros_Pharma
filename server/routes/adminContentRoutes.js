import express from 'express';
import {
  getAdminContent,
  updateAdminContent,
  uploadCmsAsset
} from '../controllers/contentController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protectAdmin);

router.get('/', getAdminContent);
router.put('/', requireRole('super_admin', 'admin', 'editor'), updateAdminContent);
router.post('/upload', requireRole('super_admin', 'admin', 'editor'), uploadSingleImage, uploadCmsAsset);

export default router;
