import express from 'express';
import { body } from 'express-validator';
import {
  getInventoryList,
  updateProductInventory,
  getInventoryLogs
} from '../controllers/inventoryController.js';
import { protectAdmin, requireRole } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protectAdmin);

router.get('/', getInventoryList);
router.get('/logs', getInventoryLogs);

const inventoryValidation = [
  body('actionType')
    .optional()
    .isIn(['increase', 'decrease', 'set', 'threshold_update'])
    .withMessage('Invalid inventory action type'),
  body('amount').optional().isNumeric().withMessage('Amount must be numeric'),
  body('quantity').optional().isNumeric().withMessage('Quantity must be numeric'),
  body('minStockLevel').optional().isNumeric().withMessage('Minimum stock level must be numeric')
];

router.patch(
  '/:productId',
  requireRole('super_admin', 'admin', 'editor'),
  inventoryValidation,
  validateRequest,
  updateProductInventory
);
router.put(
  '/:productId',
  requireRole('super_admin', 'admin', 'editor'),
  inventoryValidation,
  validateRequest,
  updateProductInventory
);

export default router;
