import Product from '../models/Product.js';
import Category from '../models/Category.js';
import InventoryLog from '../models/InventoryLog.js';
import Notification from '../models/Notification.js';
import AppError from '../utils/AppError.js';
import { createSlug } from '../utils/slugify.js';
import { uploadBuffer, deleteStoredAsset } from '../services/storageService.js';

const parseJsonField = (val, fallback) => {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

const normalizeTranslations = (raw) => {
  const parsed = parseJsonField(raw, {});
  const en = parsed.en || {};
  const fr = parsed.fr || {};
  const zh = parsed.zh || {};

  const fallbackName = en.name || fr.name || zh.name || 'Untitled Compound';
  const sanitizeSpecs = (list) =>
    Array.isArray(list)
      ? list
          .filter((s) => s && s.label && s.value)
          .map((s) => ({ label: String(s.label).trim(), value: String(s.value).trim() }))
      : [];

  return {
    en: {
      name: String(en.name || fallbackName).trim(),
      shortDescription: String(en.shortDescription || '').trim(),
      description: String(en.description || '').trim(),
      specifications: sanitizeSpecs(en.specifications)
    },
    fr: {
      name: String(fr.name || en.name || fallbackName).trim(),
      shortDescription: String(fr.shortDescription || en.shortDescription || '').trim(),
      description: String(fr.description || en.description || '').trim(),
      specifications: sanitizeSpecs(fr.specifications?.length ? fr.specifications : en.specifications)
    },
    zh: {
      name: String(zh.name || en.name || fallbackName).trim(),
      shortDescription: String(zh.shortDescription || en.shortDescription || '').trim(),
      description: String(zh.description || en.description || '').trim(),
      specifications: sanitizeSpecs(zh.specifications?.length ? zh.specifications : en.specifications)
    }
  };
};

const buildSortOption = (sort = 'newest') => {
  switch (sort) {
    case 'name_asc':
      return { 'translations.en.name': 1 };
    case 'name_desc':
      return { 'translations.en.name': -1 };
    case 'availability':
      return { stockStatus: 1, quantity: -1 };
    case 'popular':
      return { viewCount: -1, createdAt: -1 };
    case 'newest':
    default:
      return { isFeatured: -1, createdAt: -1 };
  }
};

export const getPublicProducts = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const filter = { status: 'active' };

    if (req.query.category) {
      const catParam = String(req.query.category).trim();
      if (/^[0-9a-fA-F]{24}$/.test(catParam)) {
        filter.category = catParam;
      } else {
        const catDoc = await Category.findOne({ slug: catParam.toLowerCase(), isActive: true }).select('_id');
        if (!catDoc) {
          return res.json({
            success: true,
            products: [],
            pagination: { total: 0, page, limit, pages: 0 }
          });
        }
        filter.category = catDoc._id;
      }
    }

    if (req.query.stockStatus && ['in_stock', 'low_stock', 'out_of_stock'].includes(req.query.stockStatus)) {
      filter.stockStatus = req.query.stockStatus;
    }

    if (req.query.featured === 'true') {
      filter.isFeatured = true;
    }

    if (req.query.letter && /^[a-zA-Z]$/.test(String(req.query.letter).trim())) {
      filter['translations.en.name'] = { $regex: `^${String(req.query.letter).trim()}`, $options: 'i' };
    }

    if (req.query.search) {
      const q = String(req.query.search).trim();
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = { $regex: escaped, $options: 'i' };
      filter.$or = [
        { sku: regex },
        { casNumber: regex },
        { molecularFormula: regex },
        { 'translations.en.name': regex },
        { 'translations.fr.name': regex },
        { 'translations.zh.name': regex },
        { 'translations.en.shortDescription': regex }
      ];
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'slug translations')
        .sort(buildSortOption(req.query.sort))
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter)
    ]);

    return res.json({
      success: true,
      products,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    return next(err);
  }
};

export const getPublicProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, status: 'active' })
      .populate('category', 'slug translations')
      .lean();
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }
    return res.json({ success: true, product });
  } catch (err) {
    return next(err);
  }
};

export const getPublicProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug.toLowerCase(), status: 'active' })
      .populate('category', 'slug translations')
      .lean();

    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      category: product.category?._id,
      status: 'active'
    })
      .populate('category', 'slug translations')
      .limit(4)
      .lean();

    return res.json({ success: true, product, relatedProducts });
  } catch (err) {
    return next(err);
  }
};

export const getAdminProducts = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status && ['active', 'draft', 'archived'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.stockStatus && ['in_stock', 'low_stock', 'out_of_stock'].includes(req.query.stockStatus)) {
      filter.stockStatus = req.query.stockStatus;
    }
    if (req.query.category && /^[0-9a-fA-F]{24}$/.test(String(req.query.category))) {
      filter.category = req.query.category;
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

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'slug translations')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter)
    ]);

    return res.json({
      success: true,
      products,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    return next(err);
  }
};

export const getAdminProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'slug translations').lean();
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }
    return res.json({ success: true, product });
  } catch (err) {
    return next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const translations = normalizeTranslations(req.body.translations);
    const sku = String(req.body.sku || '').toUpperCase().trim();
    const slug = createSlug(req.body.slug || translations.en.name || sku);

    if (!sku) return next(new AppError('Product SKU is required.', 400));
    if (!slug) return next(new AppError('Product slug could not be generated.', 400));
    if (!req.body.category) return next(new AppError('Category is required.', 400));

    const categoryExists = await Category.findById(req.body.category);
    if (!categoryExists) return next(new AppError('Selected category does not exist.', 400));

    const uploadedImages = [];
    if (req.files?.images?.length) {
      for (const file of req.files.images) {
        const uploaded = await uploadBuffer(file, 'products/images', 'image');
        uploadedImages.push({
          url: uploaded.url,
          publicId: uploaded.publicId,
          alt: translations.en.name
        });
      }
    }

    const existingImages = parseJsonField(req.body.existingImages, []);
    const images = [...(Array.isArray(existingImages) ? existingImages : []), ...uploadedImages];

    let technicalDataSheet = {};
    if (req.files?.technicalDataSheet?.[0]) {
      const tds = await uploadBuffer(req.files.technicalDataSheet[0], 'products/documents', 'raw');
      technicalDataSheet = { url: tds.url, publicId: tds.publicId, filename: tds.filename };
    }

    let safetyDataSheet = {};
    if (req.files?.safetyDataSheet?.[0]) {
      const sds = await uploadBuffer(req.files.safetyDataSheet[0], 'products/documents', 'raw');
      safetyDataSheet = { url: sds.url, publicId: sds.publicId, filename: sds.filename };
    }

    const quantity = Math.max(0, Number(req.body.quantity) || 0);
    const minStockLevel = Math.max(0, Number(req.body.minStockLevel ?? 5) || 0);
    const packSizes = parseJsonField(req.body.packSizes, ['10 mg', '25 mg', '50 mg', '100 mg']);

    const product = await Product.create({
      sku,
      slug,
      category: req.body.category,
      translations,
      casNumber: req.body.casNumber || '',
      molecularFormula: req.body.molecularFormula || '',
      molecularWeight: req.body.molecularWeight || '',
      purity: req.body.purity || '',
      appearance: req.body.appearance || '',
      storageCondition: req.body.storageCondition || '',
      packSizes: Array.isArray(packSizes) ? packSizes : ['10 mg', '25 mg', '50 mg', '100 mg'],
      images,
      price: req.body.price !== undefined && req.body.price !== '' ? Number(req.body.price) : null,
      currency: req.body.currency || 'USD',
      showPrice: req.body.showPrice === true || req.body.showPrice === 'true',
      quantity,
      minStockLevel,
      technicalDataSheet,
      safetyDataSheet,
      status: ['active', 'draft', 'archived'].includes(req.body.status) ? req.body.status : 'draft',
      isFeatured: req.body.isFeatured === true || req.body.isFeatured === 'true',
      createdBy: req.admin._id,
      updatedBy: req.admin._id
    });

    await InventoryLog.create({
      product: product._id,
      sku: product.sku,
      productName: product.translations.en.name,
      actionType: 'initial',
      previousQuantity: 0,
      newQuantity: product.quantity,
      changeAmount: product.quantity,
      previousMinStock: 0,
      newMinStock: product.minStockLevel,
      stockStatusAfter: product.stockStatus,
      reason: 'Initial product creation',
      updatedBy: req.admin._id
    });

    if (product.stockStatus === 'low_stock' || product.stockStatus === 'out_of_stock') {
      await Notification.create({
        type: product.stockStatus,
        title: `${product.stockStatus === 'out_of_stock' ? 'Out of Stock' : 'Low Stock'}: ${product.sku}`,
        message: `${product.translations.en.name} (${product.sku}) created with ${product.quantity} units.`,
        link: '/admin/inventory',
        referenceId: String(product._id)
      });
    }

    const populated = await Product.findById(product._id).populate('category', 'slug translations');
    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product: populated
    });
  } catch (err) {
    return next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    const prevQuantity = product.quantity;
    const prevMinStock = product.minStockLevel;
    const prevStatus = product.stockStatus;

    if (req.body.translations) {
      product.translations = normalizeTranslations(req.body.translations);
    }
    if (req.body.sku) product.sku = String(req.body.sku).toUpperCase().trim();
    if (req.body.slug) product.slug = createSlug(req.body.slug);
    if (req.body.category) {
      const cat = await Category.findById(req.body.category);
      if (!cat) return next(new AppError('Selected category does not exist.', 400));
      product.category = req.body.category;
    }

    const scalarFields = [
      'casNumber',
      'molecularFormula',
      'molecularWeight',
      'purity',
      'appearance',
      'storageCondition',
      'currency'
    ];
    for (const field of scalarFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    if (req.body.packSizes !== undefined) {
      const parsedPacks = parseJsonField(req.body.packSizes, product.packSizes);
      if (Array.isArray(parsedPacks)) product.packSizes = parsedPacks;
    }
    if (req.body.price !== undefined) {
      product.price = req.body.price === '' || req.body.price === null ? null : Number(req.body.price);
    }
    if (req.body.showPrice !== undefined) {
      product.showPrice = req.body.showPrice === true || req.body.showPrice === 'true';
    }
    if (req.body.isFeatured !== undefined) {
      product.isFeatured = req.body.isFeatured === true || req.body.isFeatured === 'true';
    }
    if (req.body.status && ['active', 'draft', 'archived'].includes(req.body.status)) {
      product.status = req.body.status;
    }
    if (req.body.quantity !== undefined) {
      const qty = Number(req.body.quantity);
      if (!Number.isFinite(qty) || qty < 0) return next(new AppError('Quantity cannot be negative.', 400));
      product.quantity = qty;
    }
    if (req.body.minStockLevel !== undefined) {
      const minQty = Number(req.body.minStockLevel);
      if (!Number.isFinite(minQty) || minQty < 0) {
        return next(new AppError('Minimum stock level cannot be negative.', 400));
      }
      product.minStockLevel = minQty;
    }

    if (req.body.existingImages !== undefined) {
      const keptImages = parseJsonField(req.body.existingImages, []);
      const keptUrls = new Set(keptImages.map((img) => img.url));
      for (const oldImg of product.images) {
        if (!keptUrls.has(oldImg.url)) {
          await deleteStoredAsset({ publicId: oldImg.publicId, url: oldImg.url, resourceType: 'image' });
        }
      }
      product.images = Array.isArray(keptImages) ? keptImages : [];
    }

    if (req.files?.images?.length) {
      for (const file of req.files.images) {
        const uploaded = await uploadBuffer(file, 'products/images', 'image');
        product.images.push({
          url: uploaded.url,
          publicId: uploaded.publicId,
          alt: product.translations.en.name
        });
      }
    }

    if (req.body.removeTds === 'true' && product.technicalDataSheet?.url) {
      await deleteStoredAsset({
        publicId: product.technicalDataSheet.publicId,
        url: product.technicalDataSheet.url,
        resourceType: 'raw'
      });
      product.technicalDataSheet = {};
    }
    if (req.files?.technicalDataSheet?.[0]) {
      if (product.technicalDataSheet?.url) {
        await deleteStoredAsset({
          publicId: product.technicalDataSheet.publicId,
          url: product.technicalDataSheet.url,
          resourceType: 'raw'
        });
      }
      const tds = await uploadBuffer(req.files.technicalDataSheet[0], 'products/documents', 'raw');
      product.technicalDataSheet = { url: tds.url, publicId: tds.publicId, filename: tds.filename };
    }

    if (req.body.removeSds === 'true' && product.safetyDataSheet?.url) {
      await deleteStoredAsset({
        publicId: product.safetyDataSheet.publicId,
        url: product.safetyDataSheet.url,
        resourceType: 'raw'
      });
      product.safetyDataSheet = {};
    }
    if (req.files?.safetyDataSheet?.[0]) {
      if (product.safetyDataSheet?.url) {
        await deleteStoredAsset({
          publicId: product.safetyDataSheet.publicId,
          url: product.safetyDataSheet.url,
          resourceType: 'raw'
        });
      }
      const sds = await uploadBuffer(req.files.safetyDataSheet[0], 'products/documents', 'raw');
      product.safetyDataSheet = { url: sds.url, publicId: sds.publicId, filename: sds.filename };
    }

    product.updatedBy = req.admin._id;
    await product.save();

    if (product.quantity !== prevQuantity || product.minStockLevel !== prevMinStock) {
      await InventoryLog.create({
        product: product._id,
        sku: product.sku,
        productName: product.translations.en.name,
        actionType: product.quantity !== prevQuantity ? 'set' : 'threshold_update',
        previousQuantity: prevQuantity,
        newQuantity: product.quantity,
        changeAmount: product.quantity - prevQuantity,
        previousMinStock: prevMinStock,
        newMinStock: product.minStockLevel,
        stockStatusAfter: product.stockStatus,
        reason: 'Updated via product editor',
        updatedBy: req.admin._id
      });

      if (
        (product.stockStatus === 'out_of_stock' || product.stockStatus === 'low_stock') &&
        product.stockStatus !== prevStatus
      ) {
        await Notification.create({
          type: product.stockStatus,
          title: `${product.stockStatus === 'out_of_stock' ? 'Out of Stock' : 'Low Stock Alert'}: ${product.sku}`,
          message: `${product.translations.en.name} (${product.sku}) is now at ${product.quantity} units.`,
          link: '/admin/inventory',
          referenceId: String(product._id)
        });
      }
    }

    const populated = await Product.findById(product._id).populate('category', 'slug translations');
    return res.json({
      success: true,
      message: 'Product updated successfully.',
      product: populated
    });
  } catch (err) {
    return next(err);
  }
};

export const updateProductStatus = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    if (req.body.status && ['active', 'draft', 'archived'].includes(req.body.status)) {
      product.status = req.body.status;
    }
    if (req.body.isFeatured !== undefined) {
      product.isFeatured = Boolean(req.body.isFeatured);
    }
    product.updatedBy = req.admin._id;
    await product.save();

    return res.json({
      success: true,
      message: 'Product status updated.',
      product
    });
  } catch (err) {
    return next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    for (const img of product.images || []) {
      await deleteStoredAsset({ publicId: img.publicId, url: img.url, resourceType: 'image' });
    }
    if (product.technicalDataSheet?.url) {
      await deleteStoredAsset({
        publicId: product.technicalDataSheet.publicId,
        url: product.technicalDataSheet.url,
        resourceType: 'raw'
      });
    }
    if (product.safetyDataSheet?.url) {
      await deleteStoredAsset({
        publicId: product.safetyDataSheet.publicId,
        url: product.safetyDataSheet.url,
        resourceType: 'raw'
      });
    }

    await Product.deleteOne({ _id: product._id });
    return res.json({
      success: true,
      message: 'Product deleted successfully.'
    });
  } catch (err) {
    return next(err);
  }
};
