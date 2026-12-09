import { ensurePrimaryContent } from './contentController.js';
import AppError from '../utils/AppError.js';

export const getSettings = async (req, res, next) => {
  try {
    const doc = await ensurePrimaryContent();
    return res.json({
      success: true,
      companyInfo: doc.companyInfo,
      settings: doc.settings,
      smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
      cloudinaryConfigured: Boolean(
        process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
      )
    });
  } catch (err) {
    return next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const doc = await ensurePrimaryContent();

    if (req.body.companyInfo) {
      doc.companyInfo = {
        ...doc.companyInfo?.toObject?.(),
        ...req.body.companyInfo
      };
      doc.markModified('companyInfo');
    }

    if (req.body.settings) {
      const incoming = req.body.settings;
      if (incoming.enabledLanguages !== undefined) {
        if (!Array.isArray(incoming.enabledLanguages) || incoming.enabledLanguages.length === 0) {
          return next(new AppError('At least one language must remain enabled.', 400));
        }
        const validLangs = incoming.enabledLanguages.filter((l) => ['en', 'fr', 'zh'].includes(l));
        if (validLangs.length === 0) {
          return next(new AppError('Invalid language codes supplied.', 400));
        }
        doc.settings.enabledLanguages = validLangs;
      }
      if (incoming.defaultLanguage) {
        if (!['en', 'fr', 'zh'].includes(incoming.defaultLanguage)) {
          return next(new AppError('Default language must be en, fr, or zh.', 400));
        }
        if (!doc.settings.enabledLanguages.includes(incoming.defaultLanguage)) {
          doc.settings.enabledLanguages.push(incoming.defaultLanguage);
        }
        doc.settings.defaultLanguage = incoming.defaultLanguage;
      }
      if (incoming.notifications) {
        doc.settings.notifications = {
          ...doc.settings.notifications,
          ...incoming.notifications
        };
      }
      doc.markModified('settings');
    }

    doc.updatedBy = req.admin._id;
    await doc.save();

    return res.json({
      success: true,
      message: 'Settings saved successfully.',
      companyInfo: doc.companyInfo,
      settings: doc.settings
    });
  } catch (err) {
    return next(err);
  }
};
