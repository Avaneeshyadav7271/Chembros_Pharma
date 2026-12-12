import Product, { getDefaultLowStockThreshold } from '../models/Product.js';
import Category from '../models/Category.js';
import AppError from '../utils/AppError.js';
import { createSlug } from '../utils/slugify.js';
import { uploadBuffer, deleteStoredAsset } from '../services/storageService.js';
import { logSecurityEvent } from '../utils/securityLogger.js';

const parseJsonField = (val, fallback) => {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'object') return val;
  if (typeof val !== 'string' || val.length > 50000) return fallback;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

const normalizeTranslations = (raw) => {
  const parsed = parseJsonField(raw, {});
  const en = parsed?.en && typeof parsed.en === 'object' ? parsed.en : {};
  const fr = parsed?.fr && typeof parsed.fr === 'object' ? parsed.fr : {};
  const zh = parsed?.zh && typeof parsed.zh === 'object' ? parsed.zh : {};

  const fallbackName = String(en.name || fr.name || zh.name || 'Untitled Compound').trim().slice(0, 220);
  const sanitizeSpecs = (list) =>
    Array.isArray(list)
      ? list
          .filter((s) => s && s.label && s.value)
          .slice(0, 30)
          .map((s) => ({
            label: String(s.label).trim().slice(0, 160),
            value: String(s.value).trim().slice(0, 500)
          }))
      : [];

  return {
    en: {
      name: String(en.name || fallbackName).trim().slice(0, 220),
      shortDescription: String(en.shortDescription || '').trim().slice(0, 500),
      description: String(en.description || '').trim().slice(0, 8000),
      specifications: sanitizeSpecs(en.specifications)
    },
    fr: {
      name: String(fr.name || en.name || fallbackName).trim().slice(0, 220),
      shortDescription: String(fr.shortDescription || en.shortDescription || '').trim().slice(0, 500),
      description: String(fr.description || en.description || '').trim().slice(0, 8000),
      specifications: sanitizeSpecs(fr.specifications?.length ? fr.specifications : en.specifications)
    },
    zh: {
      name: String(zh.name || en.name || fallbackName).trim().slice(0, 220),
      shortDescription: String(zh.shortDescription || en.shortDescription || '').trim().slice(0, 500),
      description: String(zh.description || en.description || '').trim().slice(0, 8000),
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
      const catParam = String(req.query.category).trim().slice(0, 120);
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
      const ch = String(req.query.letter).trim();
      filter['translations.en.name'] = {
        $regex: `^(?:\\d+(?:\\(\\d+\\))?-)?${ch}`,
        $options: 'i'
      };
    }

    if (req.query.search) {
      const q = String(req.query.search).trim().slice(0, 120);
      if (q) {
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = { $regex: escaped, $options: 'i' };
        filter.$or = [
          { sku: regex },
          { casNumber: regex },
          { molecularFormula: regex },
          { 'translations.en.name': regex },
          { 'translations.fr.name': regex },
          { 'translations.zh.name': regex },
          { 'translations.en.shortDescription': regex },
          { 'translations.fr.shortDescription': regex },
          { 'translations.zh.shortDescription': regex },
          { 'translations.en.description': regex }
        ];
      }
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
    const slugParam = String(req.params.slug || '').trim().toLowerCase().slice(0, 180);
    const product = await Product.findOne({ slug: slugParam, status: 'active' })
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
    const sku = String(req.body.sku || '').toUpperCase().trim().slice(0, 80);
    const slug = createSlug(req.body.slug || translations.en.name || sku).slice(0, 180);

    if (!sku) return next(new AppError('Product SKU is required.', 400));
    if (!slug) return next(new AppError('Product slug could not be generated.', 400));
    if (!req.body.category || !/^[0-9a-fA-F]{24}$/.test(String(req.body.category))) {
      return next(new AppError('Valid category is required.', 400));
    }

    const categoryExists = await Category.findById(req.body.category);
    if (!categoryExists) return next(new AppError('Selected category does not exist.', 400));

    const images = [];
    if (req.files?.images?.length) {
      for (const file of req.files.images) {
        const uploaded = await uploadBuffer(file, 'products/images', 'image');
        images.push({
          url: uploaded.url,
          publicId: uploaded.publicId,
          alt: translations.en.name
        });
      }
    }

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

    const rawQty = Number(req.body.quantity ?? 0);
    if (!Number.isFinite(rawQty) || rawQty < 0) {
      return next(new AppError('Quantity cannot be negative.', 400));
    }
    const quantity = rawQty;

    const defaultThreshold = getDefaultLowStockThreshold();
    const rawMin =
      req.body.minStockLevel === undefined || req.body.minStockLevel === ''
        ? defaultThreshold
        : Number(req.body.minStockLevel);
    if (!Number.isFinite(rawMin) || rawMin < 0) {
      return next(new AppError('Minimum stock level cannot be negative.', 400));
    }
    const minStockLevel = rawMin;

    let price = null;
    if (req.body.price !== undefined && req.body.price !== '' && req.body.price !== null) {
      const parsedPrice = Number(req.body.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return next(new AppError('Price cannot be negative.', 400));
      }
      price = parsedPrice;
    }

    const rawPackSizes = parseJsonField(req.body.packSizes, ['10 mg', '25 mg', '50 mg', '100 mg']);
    const packSizes = Array.isArray(rawPackSizes)
      ? rawPackSizes.map((s) => String(s).trim().slice(0, 40)).filter(Boolean).slice(0, 20)
      : ['10 mg', '25 mg', '50 mg', '100 mg'];

    const product = await Product.create({
      sku,
      slug,
      category: req.body.category,
      translations,
      casNumber: String(req.body.casNumber || '').trim().slice(0, 80),
      molecularFormula: String(req.body.molecularFormula || '').trim().slice(0, 120),
      molecularWeight: String(req.body.molecularWeight || '').trim().slice(0, 80),
      purity: String(req.body.purity || '').trim().slice(0, 120),
      appearance: String(req.body.appearance || '').trim().slice(0, 160),
      storageCondition: String(req.body.storageCondition || '').trim().slice(0, 200),
      packSizes,
      images,
      price,
      currency: String(req.body.currency || 'USD').trim().slice(0, 12),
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

    logSecurityEvent({
      event: 'admin_product_created',
      req,
      adminId: req.admin._id,
      details: { productId: String(product._id), sku: product.sku }
    });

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

    if (req.body.translations) {
      product.translations = normalizeTranslations(req.body.translations);
    }
    if (req.body.sku) {
      product.sku = String(req.body.sku).toUpperCase().trim().slice(0, 80);
    }
    if (req.body.slug) {
      const nextSlug = createSlug(req.body.slug).slice(0, 180);
      if (!nextSlug) return next(new AppError('Product slug cannot be empty.', 400));
      product.slug = nextSlug;
    }
    if (req.body.category) {
      if (!/^[0-9a-fA-F]{24}$/.test(String(req.body.category))) {
        return next(new AppError('Invalid category identifier.', 400));
      }
      const cat = await Category.findById(req.body.category);
      if (!cat) return next(new AppError('Selected category does not exist.', 400));
      product.category = req.body.category;
    }

    const scalarLimits = {
      casNumber: 80,
      molecularFormula: 120,
      molecularWeight: 80,
      purity: 120,
      appearance: 160,
      storageCondition: 200,
      currency: 12
    };
    for (const [field, maxLen] of Object.entries(scalarLimits)) {
      if (req.body[field] !== undefined) {
        product[field] = String(req.body[field]).trim().slice(0, maxLen);
      }
    }

    if (req.body.packSizes !== undefined) {
      const parsedPacks = parseJsonField(req.body.packSizes, product.packSizes);
      if (Array.isArray(parsedPacks)) {
        product.packSizes = parsedPacks.map((s) => String(s).trim().slice(0, 40)).filter(Boolean).slice(0, 20);
      }
    }
    if (req.body.price !== undefined) {
      if (req.body.price === '' || req.body.price === null) {
        product.price = null;
      } else {
        const parsedPrice = Number(req.body.price);
        if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
          return next(new AppError('Price cannot be negative.', 400));
        }
        product.price = parsedPrice;
      }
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
    if (req.body.minStockLevel !== undefined && req.body.minStockLevel !== '') {
      const minQty = Number(req.body.minStockLevel);
      if (!Number.isFinite(minQty) || minQty < 0) {
        return next(new AppError('Minimum stock level cannot be negative.', 400));
      }
      product.minStockLevel = minQty;
    }

    if (req.body.existingImages !== undefined) {
      const requestedKept = parseJsonField(req.body.existingImages, []);
      const requestedUrls = new Set(
        Array.isArray(requestedKept) ? requestedKept.map((img) => String(img?.url || '')) : []
      );

      // Only allow retaining images already owned by this product (prevents IDOR & unsafe URL injection)
      const verifiedKept = [];
      for (const oldImg of product.images) {
        if (requestedUrls.has(oldImg.url)) {
          verifiedKept.push(oldImg);
        } else {
          await deleteStoredAsset({ publicId: oldImg.publicId, url: oldImg.url, resourceType: 'image' });
        }
      }
      product.images = verifiedKept;
    }

    if (req.files?.images?.length) {
      for (const file of req.files.images) {
        if (product.images.length >= 6) break;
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

    logSecurityEvent({
      event: 'admin_product_updated',
      req,
      adminId: req.admin._id,
      details: { productId: String(product._id), sku: product.sku }
    });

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

    logSecurityEvent({
      event: 'admin_product_status_updated',
      req,
      adminId: req.admin._id,
      details: { productId: String(product._id), status: product.status }
    });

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

    const deletedSku = product.sku;
    const deletedId = String(product._id);
    await Product.deleteOne({ _id: product._id });

    logSecurityEvent({
      event: 'admin_product_deleted',
      req,
      adminId: req.admin._id,
      details: { productId: deletedId, sku: deletedSku }
    });

    return res.json({
      success: true,
      message: 'Product deleted successfully.'
    });
  } catch (err) {
    return next(err);
  }
};
