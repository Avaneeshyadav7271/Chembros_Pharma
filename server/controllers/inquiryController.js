import Inquiry from '../models/Inquiry.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import {
  uploadBuffer,
  deleteStoredAsset,
  resolvePrivateAttachmentPath,
  getPrivateAttachmentDownloadUrl,
  sanitizeDisplayFilename
} from '../services/storageService.js';
import { logSecurityEvent } from '../utils/securityLogger.js';

export const submitInquiry = async (req, res, next) => {
  try {
    const type = req.body.type === 'quote' ? 'quote' : 'contact';
    let productDoc = null;

    if (req.body.product && /^[0-9a-fA-F]{24}$/.test(String(req.body.product))) {
      productDoc = await Product.findOne({ _id: req.body.product, status: 'active' }).select('_id sku translations');
    }

    let attachment = {};
    if (req.file) {
      attachment = await uploadBuffer(req.file, 'inquiries/attachments', 'raw', { privateStorage: true });
    }

    const inquiry = await Inquiry.create({
      type,
      fullName: String(req.body.fullName || '').trim().slice(0, 150),
      companyName: String(req.body.companyName || '').trim().slice(0, 180),
      email: String(req.body.email || '').trim().toLowerCase().slice(0, 180),
      phone: String(req.body.phone || '').trim().slice(0, 40),
      subject: String(req.body.subject || '').trim().slice(0, 250),
      product: productDoc ? productDoc._id : null,
      productName: String(req.body.productName || productDoc?.translations?.en?.name || '').trim().slice(0, 250),
      requiredQuantity: String(req.body.requiredQuantity || '').trim().slice(0, 120),
      projectRequirements: String(req.body.projectRequirements || '').trim().slice(0, 4000),
      message: String(req.body.message || '').trim().slice(0, 4000),
      attachment,
      language: ['en', 'fr', 'zh'].includes(req.body.language) ? req.body.language : 'en'
    });

    if (inquiry.attachment?.storageKey) {
      inquiry.attachment.url = `/api/inquiries/${inquiry._id}/attachment`;
      await inquiry.save();
    }

    logSecurityEvent({
      event: 'public_inquiry_submitted',
      req,
      details: { inquiryId: String(inquiry._id), type: inquiry.type }
    });

    return res.status(201).json({
      success: true,
      message: 'Your inquiry has been submitted successfully.',
      inquiry: {
        id: inquiry._id,
        inquiryNumber: inquiry.inquiryNumber,
        type: inquiry.type
      }
    });
  } catch (err) {
    return next(err);
  }
};

export const getAdminInquiries = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.type && ['contact', 'quote'].includes(req.query.type)) {
      filter.type = req.query.type;
    }
    if (req.query.search) {
      const q = String(req.query.search).trim().slice(0, 120);
      if (q) {
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = { $regex: escaped, $options: 'i' };
        filter.$or = [
          { inquiryNumber: regex },
          { fullName: regex },
          { companyName: regex },
          { email: regex },
          { productName: regex },
          { subject: regex }
        ];
      }
    }

    const [inquiries, total] = await Promise.all([
      Inquiry.find(filter)
        .populate('product', 'sku slug translations')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Inquiry.countDocuments(filter)
    ]);

    return res.json({
      success: true,
      inquiries,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    return next(err);
  }
};

export const getAdminInquiryById = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id)
      .populate('product', 'sku slug translations casNumber')
      .lean();
    if (!inquiry) {
      return next(new AppError('Inquiry not found.', 404));
    }
    return res.json({ success: true, inquiry });
  } catch (err) {
    return next(err);
  }
};

export const downloadInquiryAttachment = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id).select('+attachment.storageKey');
    if (!inquiry || (!inquiry.attachment?.storageKey && !inquiry.attachment?.publicId)) {
      return next(new AppError('Attachment not found.', 404));
    }

    const safeFilename = sanitizeDisplayFilename(inquiry.attachment.filename || 'attachment');
    if (inquiry.attachment.publicId && String(inquiry.attachment.storageKey || '').startsWith('cloudinary:')) {
      const signedUrl = getPrivateAttachmentDownloadUrl(inquiry.attachment.publicId);
      if (!signedUrl) {
        return next(new AppError('Attachment download is unavailable.', 503));
      }
      return res.redirect(signedUrl);
    }

    const filePath = resolvePrivateAttachmentPath(inquiry.attachment.storageKey);
    if (!filePath) {
      return next(new AppError('Attachment file not found.', 404));
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    return res.sendFile(filePath);
  } catch (err) {
    return next(err);
  }
};

export const deleteInquiry = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id).select('+attachment.storageKey');
    if (!inquiry) {
      return next(new AppError('Inquiry not found.', 404));
    }

    if (inquiry.attachment?.storageKey || inquiry.attachment?.publicId || inquiry.attachment?.url) {
      await deleteStoredAsset({
        publicId: inquiry.attachment.publicId,
        url: inquiry.attachment.url,
        storageKey: inquiry.attachment.storageKey,
        resourceType: 'raw'
      });
    }

    const deletedNumber = inquiry.inquiryNumber;
    const deletedId = String(inquiry._id);
    await Inquiry.deleteOne({ _id: inquiry._id });

    logSecurityEvent({
      event: 'admin_inquiry_deleted',
      req,
      adminId: req.admin._id,
      details: { inquiryId: deletedId, inquiryNumber: deletedNumber }
    });

    return res.json({
      success: true,
      message: 'Inquiry deleted successfully.'
    });
  } catch (err) {
    return next(err);
  }
};
