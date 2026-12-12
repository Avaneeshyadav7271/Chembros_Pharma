import WebsiteContent from '../models/WebsiteContent.js';
import { getDefaultWebsiteContent } from '../services/defaultContentService.js';
import { getEnvConfig } from '../config/env.js';

const normalizeWhatsappNumber = (raw = '') => {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (digits.length < 8 || digits.length > 15) return '';
  if (/^0+$/.test(digits) || digits === '1234567890' || digits === '9876543210') return '';
  return digits;
};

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
    const defaults = getDefaultWebsiteContent();
    const { whatsappNumber } = getEnvConfig();
    const content = doc.toObject();

    if (content.settings?.notifications) {
      delete content.settings.notifications;
    }
    content.companyInfo = {
      ...(content.companyInfo || {}),
      whatsappNumber: normalizeWhatsappNumber(whatsappNumber || content.companyInfo?.whatsappNumber || '')
    };
    content.legal = defaults.legal;

    return res.json({ success: true, content });
  } catch (err) {
    return next(err);
  }
};
