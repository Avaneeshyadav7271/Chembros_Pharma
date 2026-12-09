import express from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectAdmin);

router.get('/', getSettings);
router.put('/', requireRole('super_admin', 'admin'), updateSettings);

export default router;
