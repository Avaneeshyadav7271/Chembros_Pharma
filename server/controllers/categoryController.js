import Category from '../models/Category.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { createSlug } from '../utils/slugify.js';
import { uploadBuffer, deleteStoredAsset } from '../services/storageService.js';
import { logSecurityEvent } from '../utils/securityLogger.js';

const parseTranslations = (raw) => {
  let parsed = {};
  if (typeof raw === 'string') {
    if (raw.length > 20000) {
      throw new AppError('Translations payload exceeds maximum allowed size.', 400);
    }
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new AppError('Invalid translations JSON payload.', 400);
    }
  } else if (raw && typeof raw === 'object') {
    parsed = raw;
  }

  const enName = String(parsed.en?.name || parsed.fr?.name || parsed.zh?.name || 'Untitled Category').trim().slice(0, 140);
  return {
    en: {
      name: String(parsed.en?.name || enName).trim().slice(0, 140),
      description: String(parsed.en?.description || '').trim().slice(0, 1000)
    },
    fr: {
      name: String(parsed.fr?.name || enName).trim().slice(0, 140),
      description: String(parsed.fr?.description || parsed.en?.description || '').trim().slice(0, 1000)
    },
    zh: {
      name: String(parsed.zh?.name || enName).trim().slice(0, 140),
      description: String(parsed.zh?.description || parsed.en?.description || '').trim().slice(0, 1000)
    }
  };
};

export const getPublicCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1, createdAt: 1 }).lean();
    const counts = await Product.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0
    }));

    return res.json({ success: true, categories: enriched });
  } catch (err) {
    return next(err);
  }
};

export const getAdminCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ displayOrder: 1, createdAt: 1 }).lean();
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0
    }));

    return res.json({ success: true, categories: enriched });
  } catch (err) {
    return next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const translations = parseTranslations(req.body.translations);
    const slug = createSlug(req.body.slug || translations.en.name);
    if (!slug) {
      return next(new AppError('Category slug is required.', 400));
    }

    let image = { url: '', publicId: '' };
    if (req.file) {
      const uploaded = await uploadBuffer(req.file, 'categories', 'image');
      image = { url: uploaded.url, publicId: uploaded.publicId };
    }

    const category = await Category.create({
      slug,
      translations,
      image,
      displayOrder: Number(req.body.displayOrder) || 0,
      isActive: req.body.isActive === undefined ? true : req.body.isActive === true || req.body.isActive === 'true'
    });

    logSecurityEvent({
      event: 'admin_category_created',
      req,
      adminId: req.admin._id,
      details: { categoryId: String(category._id), slug: category.slug }
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category: { ...category.toObject(), productCount: 0 }
    });
  } catch (err) {
    return next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new AppError('Category not found.', 404));
    }

    if (req.body.translations) {
      category.translations = parseTranslations(req.body.translations);
    }
    if (req.body.slug) {
      const nextSlug = createSlug(req.body.slug);
      if (!nextSlug) return next(new AppError('Category slug cannot be empty.', 400));
      category.slug = nextSlug;
    }
    if (req.body.displayOrder !== undefined) {
      category.displayOrder = Number(req.body.displayOrder) || 0;
    }
    if (req.body.isActive !== undefined) {
      category.isActive = req.body.isActive === true || req.body.isActive === 'true';
    }

    if (req.file) {
      if (category.image?.url) {
        await deleteStoredAsset({ publicId: category.image.publicId, url: category.image.url, resourceType: 'image' });
      }
      const uploaded = await uploadBuffer(req.file, 'categories', 'image');
      category.image = { url: uploaded.url, publicId: uploaded.publicId };
    } else if (req.body.removeImage === 'true' && category.image?.url) {
      await deleteStoredAsset({ publicId: category.image.publicId, url: category.image.url, resourceType: 'image' });
      category.image = { url: '', publicId: '' };
    }

    await category.save();
    const productCount = await Product.countDocuments({ category: category._id });

    logSecurityEvent({
      event: 'admin_category_updated',
      req,
      adminId: req.admin._id,
      details: { categoryId: String(category._id), slug: category.slug }
    });

    return res.json({
      success: true,
      message: 'Category updated successfully.',
      category: { ...category.toObject(), productCount }
    });
  } catch (err) {
    return next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new AppError('Category not found.', 404));
    }

    const assignedCount = await Product.countDocuments({ category: category._id });
    if (assignedCount > 0) {
      return next(
        new AppError(
          `Cannot delete category while ${assignedCount} product(s) are assigned to it. Reassign products first.`,
          400
        )
      );
    }

    if (category.image?.url) {
      await deleteStoredAsset({ publicId: category.image.publicId, url: category.image.url, resourceType: 'image' });
    }

    const deletedId = String(category._id);
    await Category.deleteOne({ _id: category._id });

    logSecurityEvent({
      event: 'admin_category_deleted',
      req,
      adminId: req.admin._id,
      details: { categoryId: deletedId }
    });

    return res.json({
      success: true,
      message: 'Category deleted successfully.'
    });
  } catch (err) {
    return next(err);
  }
};

export const assignProductsToCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new AppError('Category not found.', 404));
    }

    const { productIds } = req.body;
    if (!Array.isArray(productIds) || productIds.length === 0) {
      return next(new AppError('Provide at least one product ID to assign.', 400));
    }

    const validIds = productIds.filter((pid) => typeof pid === 'string' && /^[0-9a-fA-F]{24}$/.test(pid));
    if (validIds.length !== productIds.length) {
      return next(new AppError('One or more product identifiers are invalid.', 400));
    }

    const result = await Product.updateMany(
      { _id: { $in: validIds } },
      { $set: { category: category._id, updatedBy: req.admin._id } }
    );

    return res.json({
      success: true,
      message: `${result.modifiedCount} product(s) assigned to ${category.translations.en.name}.`
    });
  } catch (err) {
    return next(err);
  }
};
