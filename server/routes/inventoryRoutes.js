import express from 'express';
import {
  getInventoryList,
  getInventoryStats,
  getAdminDashboardOverview
} from '../controllers/inventoryController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectAdmin);
router.use(requireRole('super_admin', 'admin'));

router.get('/', getInventoryList);
router.get('/stats', getInventoryStats);
router.get('/dashboard', getAdminDashboardOverview);

export default router;
