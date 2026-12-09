import Inquiry from '../models/Inquiry.js';
import Product from '../models/Product.js';
import Notification from '../models/Notification.js';
import WebsiteContent from '../models/WebsiteContent.js';
import AppError from '../utils/AppError.js';
import { uploadBuffer, deleteStoredAsset } from '../services/storageService.js';
import { sendInquiryNotificationEmail } from '../services/emailService.js';

export const submitInquiry = async (req, res, next) => {
  try {
    const type = req.body.type === 'quote' ? 'quote' : 'contact';
    let productDoc = null;

    if (req.body.product && /^[0-9a-fA-F]{24}$/.test(String(req.body.product))) {
      productDoc = await Product.findById(req.body.product).select('_id sku translations');
    }

    let attachment = {};
    if (req.file) {
      attachment = await uploadBuffer(req.file, 'inquiries/attachments', 'raw');
    }

    const inquiry = await Inquiry.create({
      type,
      fullName: req.body.fullName,
      companyName: req.body.companyName || '',
      email: req.body.email,
      phone: req.body.phone || '',
      subject: req.body.subject || '',
      product: productDoc ? productDoc._id : null,
      productName: req.body.productName || productDoc?.translations?.en?.name || '',
      requiredQuantity: req.body.requiredQuantity || '',
      projectRequirements: req.body.projectRequirements || '',
      message: req.body.message || '',
      attachment,
      language: ['en', 'fr', 'zh'].includes(req.body.language) ? req.body.language : 'en'
    });

    await Notification.create({
      type: 'new_inquiry',
      title: `New ${type === 'quote' ? 'Quote Request' : 'Inquiry'}: ${inquiry.inquiryNumber}`,
      message: `${inquiry.fullName} (${inquiry.companyName || inquiry.email}) submitted a ${type} request.`,
      link: '/admin/inquiries',
      referenceId: String(inquiry._id)
    });

    const siteConfig = await WebsiteContent.findOne({ key: 'primary' }).select('settings companyInfo').lean();
    const shouldNotify = siteConfig?.settings?.notifications?.emailOnInquiry !== false;
    const recipientEmail =
      siteConfig?.settings?.notifications?.notificationEmail ||
      siteConfig?.companyInfo?.email ||
      process.env.COMPANY_NOTIFICATION_EMAIL;

    if (shouldNotify && recipientEmail) {
      sendInquiryNotificationEmail({ inquiry, recipientEmail }).catch(() => {});
    }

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
    if (req.query.status && ['new', 'in_progress', 'responded', 'completed', 'rejected'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.type && ['contact', 'quote'].includes(req.query.type)) {
      filter.type = req.query.type;
    }
    if (req.query.search) {
      const q = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = { $regex: q, $options: 'i' };
      filter.$or = [
        { inquiryNumber: regex },
        { fullName: regex },
        { companyName: regex },
        { email: regex },
        { productName: regex },
        { subject: regex }
      ];
    }

    const [inquiries, total, newCount] = await Promise.all([
      Inquiry.find(filter)
        .populate('product', 'sku slug translations')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Inquiry.countDocuments(filter),
      Inquiry.countDocuments({ status: 'new' })
    ]);

    return res.json({
      success: true,
      inquiries,
      newCount,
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

export const updateInquiry = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return next(new AppError('Inquiry not found.', 404));
    }

    if (req.body.status) {
      if (!['new', 'in_progress', 'responded', 'completed', 'rejected'].includes(req.body.status)) {
        return next(new AppError('Invalid inquiry status.', 400));
      }
      inquiry.status = req.body.status;
    }

    if (req.body.internalNote && String(req.body.internalNote).trim()) {
      inquiry.internalNotes.push({
        note: String(req.body.internalNote).trim(),
        authorName: req.admin.name,
        authorId: req.admin._id,
        createdAt: new Date()
      });
    }

    await inquiry.save();
    const updated = await Inquiry.findById(inquiry._id).populate('product', 'sku slug translations').lean();
    return res.json({
      success: true,
      message: 'Inquiry updated successfully.',
      inquiry: updated
    });
  } catch (err) {
    return next(err);
  }
};

export const deleteInquiry = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return next(new AppError('Inquiry not found.', 404));
    }

    if (inquiry.attachment?.url) {
      await deleteStoredAsset({
        publicId: inquiry.attachment.publicId,
        url: inquiry.attachment.url,
        resourceType: 'raw'
      });
    }

    await Inquiry.deleteOne({ _id: inquiry._id });
    return res.json({
      success: true,
      message: 'Inquiry deleted successfully.'
    });
  } catch (err) {
    return next(err);
  }
};
