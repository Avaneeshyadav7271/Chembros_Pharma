import Category from '../models/Category.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { createSlug } from '../utils/slugify.js';
import { uploadBuffer, deleteStoredAsset } from '../services/storageService.js';

const parseTranslations = (raw) => {
  const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw || {};
  const enName = parsed.en?.name || parsed.fr?.name || parsed.zh?.name || 'Untitled Category';
  return {
    en: {
      name: String(parsed.en?.name || enName).trim(),
      description: String(parsed.en?.description || '').trim()
    },
    fr: {
      name: String(parsed.fr?.name || enName).trim(),
      description: String(parsed.fr?.description || parsed.en?.description || '').trim()
    },
    zh: {
      name: String(parsed.zh?.name || enName).trim(),
      description: String(parsed.zh?.description || parsed.en?.description || '').trim()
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
      category.slug = createSlug(req.body.slug);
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

    await Category.deleteOne({ _id: category._id });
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

    const result = await Product.updateMany(
      { _id: { $in: productIds } },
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
