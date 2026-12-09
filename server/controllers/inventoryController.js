import Product from '../models/Product.js';
import InventoryLog from '../models/InventoryLog.js';
import AppError from '../utils/AppError.js';
import { adjustProductStock } from '../services/inventoryService.js';

export const getInventoryList = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.stockStatus && ['in_stock', 'low_stock', 'out_of_stock'].includes(req.query.stockStatus)) {
      filter.stockStatus = req.query.stockStatus;
    }
    if (req.query.search) {
      const q = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = { $regex: q, $options: 'i' };
      filter.$or = [
        { sku: regex },
        { casNumber: regex },
        { 'translations.en.name': regex },
        { 'translations.fr.name': regex },
        { 'translations.zh.name': regex }
      ];
    }

    const [items, total, summaryAgg] = await Promise.all([
      Product.find(filter)
        .select('sku slug translations images quantity minStockLevel stockStatus status updatedAt category')
        .populate('category', 'slug translations')
        .sort({ stockStatus: -1, updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
      Product.aggregate([
        {
          $group: {
            _id: '$stockStatus',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const summary = { in_stock: 0, low_stock: 0, out_of_stock: 0, total: 0 };
    for (const row of summaryAgg) {
      summary[row._id] = row.count;
      summary.total += row.count;
    }

    return res.json({
      success: true,
      items,
      summary,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    return next(err);
  }
};

export const updateProductInventory = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    const { actionType, amount, quantity, minStockLevel, reason } = req.body;
    const resolvedAction = actionType || (quantity !== undefined ? 'set' : 'threshold_update');
    const resolvedAmount = amount !== undefined ? amount : quantity;

    const { product: updatedProduct, log } = await adjustProductStock({
      product,
      actionType: resolvedAction,
      amount: resolvedAmount,
      minStockLevel,
      reason,
      adminId: req.admin._id
    });

    return res.json({
      success: true,
      message: 'Inventory updated successfully.',
      product: updatedProduct,
      log
    });
  } catch (err) {
    return next(err);
  }
};

export const getInventoryLogs = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.productId && /^[0-9a-fA-F]{24}$/.test(String(req.query.productId))) {
      filter.product = req.query.productId;
    }
    if (req.query.actionType) {
      filter.actionType = req.query.actionType;
    }

    const [logs, total] = await Promise.all([
      InventoryLog.find(filter)
        .populate('updatedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      InventoryLog.countDocuments(filter)
    ]);

    return res.json({
      success: true,
      logs,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    return next(err);
  }
};
