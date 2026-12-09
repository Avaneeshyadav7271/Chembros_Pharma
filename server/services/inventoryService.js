import InventoryLog from '../models/InventoryLog.js';
import Notification from '../models/Notification.js';
import AppError from '../utils/AppError.js';

export const adjustProductStock = async ({
  product,
  actionType,
  amount,
  minStockLevel,
  reason = '',
  adminId = null
}) => {
  const previousQuantity = product.quantity;
  const previousMinStock = product.minStockLevel;
  const previousStatus = product.stockStatus;

  let nextQuantity = previousQuantity;
  const numericAmount = amount !== undefined && amount !== null ? Number(amount) : null;

  if (actionType === 'increase') {
    if (!Number.isFinite(numericAmount) || numericAmount < 0) {
      throw new AppError('Increase amount must be a non-negative number', 400);
    }
    nextQuantity = previousQuantity + numericAmount;
  } else if (actionType === 'decrease') {
    if (!Number.isFinite(numericAmount) || numericAmount < 0) {
      throw new AppError('Decrease amount must be a non-negative number', 400);
    }
    nextQuantity = previousQuantity - numericAmount;
    if (nextQuantity < 0) {
      throw new AppError('Stock quantity cannot be reduced below zero', 400);
    }
  } else if (actionType === 'set') {
    if (!Number.isFinite(numericAmount) || numericAmount < 0) {
      throw new AppError('Quantity must be a non-negative number', 400);
    }
    nextQuantity = numericAmount;
  } else if (actionType !== 'threshold_update') {
    throw new AppError('Invalid inventory action type', 400);
  }

  let nextMinStock = previousMinStock;
  if (minStockLevel !== undefined && minStockLevel !== null) {
    const parsedMin = Number(minStockLevel);
    if (!Number.isFinite(parsedMin) || parsedMin < 0) {
      throw new AppError('Minimum stock level must be a non-negative number', 400);
    }
    nextMinStock = parsedMin;
  }

  product.quantity = nextQuantity;
  product.minStockLevel = nextMinStock;
  if (adminId) product.updatedBy = adminId;

  await product.save();

  const log = await InventoryLog.create({
    product: product._id,
    sku: product.sku,
    productName: product.translations?.en?.name || product.sku,
    actionType,
    previousQuantity,
    newQuantity: product.quantity,
    changeAmount: product.quantity - previousQuantity,
    previousMinStock,
    newMinStock: product.minStockLevel,
    stockStatusAfter: product.stockStatus,
    reason: reason || `Inventory updated via ${actionType}`,
    updatedBy: adminId
  });

  if (product.stockStatus === 'out_of_stock' && previousStatus !== 'out_of_stock') {
    await Notification.create({
      type: 'out_of_stock',
      title: `Out of Stock: ${product.sku}`,
      message: `${product.translations?.en?.name || product.sku} (${product.sku}) has reached 0 available units.`,
      link: '/admin/inventory',
      referenceId: String(product._id)
    });
  } else if (product.stockStatus === 'low_stock' && previousStatus !== 'low_stock') {
    await Notification.create({
      type: 'low_stock',
      title: `Low Stock Alert: ${product.sku}`,
      message: `${product.translations?.en?.name || product.sku} (${product.sku}) is at ${product.quantity} units (min threshold: ${product.minStockLevel}).`,
      link: '/admin/inventory',
      referenceId: String(product._id)
    });
  }

  return { product, log };
};
