import WebsiteContent from '../models/WebsiteContent.js';
import { getDefaultWebsiteContent } from '../services/defaultContentService.js';
import { uploadBuffer } from '../services/storageService.js';
import AppError from '../utils/AppError.js';

export const ensurePrimaryContent = async () => {
  let doc = await WebsiteContent.findOne({ key: 'primary' });
  if (!doc) {
    doc = await WebsiteContent.create(getDefaultWebsiteContent());
  }
  return doc;
};

export const getPublicContent = async (req, res, next) => {
  try {
    const doc = await ensurePrimaryContent();
    const content = doc.toObject();
    if (content.settings?.notifications) {
      delete content.settings.notifications;
    }
    return res.json({ success: true, content });
  } catch (err) {
    return next(err);
  }
};

export const getAdminContent = async (req, res, next) => {
  try {
    const doc = await ensurePrimaryContent();
    return res.json({ success: true, content: doc });
  } catch (err) {
    return next(err);
  }
};

export const updateAdminContent = async (req, res, next) => {
  try {
    const doc = await ensurePrimaryContent();
    const allowedSections = [
      'companyInfo',
      'banner',
      'hero',
      'about',
      'services',
      'whyChooseUs',
      'researchDevelopment',
      'qualityAssurance',
      'workingProcess',
      'cta',
      'footer',
      'legal'
    ];

    for (const section of allowedSections) {
      if (req.body[section] !== undefined) {
        doc[section] = req.body[section];
        doc.markModified(section);
      }
    }

    doc.updatedBy = req.admin._id;
    await doc.save();

    return res.json({
      success: true,
      message: 'Website content updated successfully.',
      content: doc
    });
  } catch (err) {
    return next(err);
  }
};

export const uploadCmsAsset = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please choose an image file to upload.', 400));
    }
    const folder = String(req.body.folder || 'cms').replace(/[^a-zA-Z0-9/_-]/g, '');
    const uploaded = await uploadBuffer(req.file, folder || 'cms', 'image');
    return res.json({
      success: true,
      asset: {
        url: uploaded.url,
        publicId: uploaded.publicId
      }
    });
  } catch (err) {
    return next(err);
  }
};
