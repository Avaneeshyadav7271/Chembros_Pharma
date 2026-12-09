import express from 'express';
import {
  getAnalyticsOverview,
  getVisitorAnalytics,
  getProductAnalytics
} from '../controllers/analyticsController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectAdmin);

router.get('/overview', getAnalyticsOverview);
router.get('/visitors', getVisitorAnalytics);
router.get('/products', getProductAnalytics);

export default router;
