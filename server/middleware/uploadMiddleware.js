import path from 'path';
import multer from 'multer';
import AppError from '../utils/AppError.js';

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/svg+xml'
]);

const DOC_MIME_TYPES = new Set(['application/pdf']);

const ATTACHMENT_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp'
]);

const storage = multer.memoryStorage();

const imageOnlyFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (IMAGE_MIME_TYPES.has(file.mimetype) && ['.jpg', '.jpeg', '.png', '.webp', '.svg'].includes(ext)) {
    return cb(null, true);
  }
  return cb(new AppError('Only JPG, PNG, WEBP, or SVG images are allowed.', 400));
};

const productAssetsFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (file.fieldname === 'images') {
    if (IMAGE_MIME_TYPES.has(file.mimetype) && ['.jpg', '.jpeg', '.png', '.webp', '.svg'].includes(ext)) {
      return cb(null, true);
    }
    return cb(new AppError('Product images must be JPG, PNG, WEBP, or SVG.', 400));
  }

  if (file.fieldname === 'technicalDataSheet' || file.fieldname === 'safetyDataSheet') {
    if (DOC_MIME_TYPES.has(file.mimetype) && ext === '.pdf') {
      return cb(null, true);
    }
    return cb(new AppError('Technical and Safety Data Sheets must be PDF files.', 400));
  }

  return cb(new AppError(`Unexpected upload field: ${file.fieldname}`, 400));
};

const attachmentFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (
    ATTACHMENT_MIME_TYPES.has(file.mimetype) &&
    ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.webp'].includes(ext)
  ) {
    return cb(null, true);
  }
  return cb(new AppError('Attachment must be a PDF, DOC, DOCX, JPG, PNG, or WEBP file.', 400));
};

export const uploadSingleImage = multer({
  storage,
  fileFilter: imageOnlyFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
}).single('image');

export const uploadProductAssets = multer({
  storage,
  fileFilter: productAssetsFilter,
  limits: { fileSize: 15 * 1024 * 1024 }
}).fields([
  { name: 'images', maxCount: 6 },
  { name: 'technicalDataSheet', maxCount: 1 },
  { name: 'safetyDataSheet', maxCount: 1 }
]);

export const uploadInquiryAttachment = multer({
  storage,
  fileFilter: attachmentFilter,
  limits: { fileSize: 10 * 1024 * 1024 }
}).single('attachment');
