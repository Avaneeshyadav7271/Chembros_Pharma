import Product, { computeStockStatus, getDefaultLowStockThreshold } from '../models/Product.js';
import Inquiry from '../models/Inquiry.js';

const calculateStockStatsFromDb = async () => {
  const defaultThreshold = getDefaultLowStockThreshold();
  const products = await Product.find()
    .select('quantity minStockLevel stockStatus')
    .lean();

  let totalProducts = 0;
  let inStockProducts = 0;
  let lowStockProducts = 0;
  let outOfStockProducts = 0;
  let availableStockQuantity = 0;

  for (const prod of products) {
    totalProducts += 1;
    const qty = Math.max(0, Number(prod.quantity) || 0);
    availableStockQuantity += qty;
    const threshold =
      prod.minStockLevel !== undefined && prod.minStockLevel !== null
        ? Number(prod.minStockLevel)
        : defaultThreshold;
    const status = computeStockStatus(qty, threshold);
    if (status === 'in_stock') inStockProducts += 1;
    else if (status === 'low_stock') lowStockProducts += 1;
    else outOfStockProducts += 1;
  }

  return {
    totalProducts,
    inStockProducts,
    lowStockProducts,
    outOfStockProducts,
    availableStockQuantity,
    lowStockThreshold: defaultThreshold
  };
};

export const getInventoryStats = async (req, res, next) => {
  try {
    const [stockStats, totalInquiries] = await Promise.all([
      calculateStockStatsFromDb(),
      Inquiry.countDocuments()
    ]);

    return res.json({
      success: true,
      stats: {
        ...stockStats,
        totalInquiries
      }
    });
  } catch (err) {
    return next(err);
  }
};

export const getAdminDashboardOverview = async (req, res, next) => {
  try {
    const [stockStats, totalInquiries, recentInquiries, recentProducts] = await Promise.all([
      calculateStockStatsFromDb(),
      Inquiry.countDocuments(),
      Inquiry.find()
        .populate('product', 'sku translations')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Product.find()
        .populate('category', 'translations')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    return res.json({
      success: true,
      stats: {
        totalProducts: stockStats.totalProducts,
        inStockProducts: stockStats.inStockProducts,
        lowStockProducts: stockStats.lowStockProducts,
        outOfStockProducts: stockStats.outOfStockProducts,
        availableStockQuantity: stockStats.availableStockQuantity,
        lowStockThreshold: stockStats.lowStockThreshold,
        totalInquiries
      },
      recentInquiries,
      recentProducts
    });
  } catch (err) {
    return next(err);
  }
};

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
      const q = String(req.query.search).trim().slice(0, 120);
      if (q) {
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = { $regex: escaped, $options: 'i' };
        filter.$or = [
          { sku: regex },
          { casNumber: regex },
          { 'translations.en.name': regex },
          { 'translations.fr.name': regex },
          { 'translations.zh.name': regex }
        ];
      }
    }

    const [items, total, stockStats] = await Promise.all([
      Product.find(filter)
        .select('sku slug translations images quantity minStockLevel stockStatus status updatedAt category')
        .populate('category', 'slug translations')
        .sort({ stockStatus: -1, updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
      calculateStockStatsFromDb()
    ]);

    return res.json({
      success: true,
      items,
      summary: {
        total: stockStats.totalProducts,
        in_stock: stockStats.inStockProducts,
        low_stock: stockStats.lowStockProducts,
        out_of_stock: stockStats.outOfStockProducts,
        availableStockQuantity: stockStats.availableStockQuantity,
        lowStockThreshold: stockStats.lowStockThreshold
      },
      pagination: { total, page, limit, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    return next(err);
  }
};
