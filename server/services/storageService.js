import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { cloudinary, configureCloudinary } from '../config/cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const uploadsRoot = path.resolve(__dirname, '..', 'uploads');
export const privateUploadsRoot = path.resolve(__dirname, '..', 'private_uploads');

export const sanitizeDisplayFilename = (originalName = 'file') => {
  const base = path
    .basename(String(originalName || 'file'))
    .replace(/[\r\n\t"\\/:*?<>|]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim();
  return (base || 'file').slice(0, 140);
};

const sanitizeDiskFilename = (originalName = 'file') => {
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, '');
  const base =
    path
      .basename(originalName, path.extname(originalName))
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 50) || 'asset';
  const suffix = crypto.randomBytes(6).toString('hex');
  return `${Date.now()}-${suffix}-${base}${ext}`;
};

const sanitizeFolder = (folder = 'general') => {
  const cleaned = String(folder || 'general')
    .replace(/\\/g, '/')
    .split('/')
    .map((seg) => seg.replace(/[^a-zA-Z0-9_-]/g, ''))
    .filter((seg) => seg && seg !== '.' && seg !== '..')
    .join('/');
  return cleaned || 'general';
};

export const uploadBuffer = async (file, folder = 'general', resourceType = 'auto', options = {}) => {
  if (!file || !file.buffer) {
    throw new Error('No file buffer provided for upload');
  }

  const safeFolder = sanitizeFolder(folder);
  const displayFilename = sanitizeDisplayFilename(file.originalname);
  const privateStorage = Boolean(options.privateStorage);
  const useCloudinary = configureCloudinary();

  if (useCloudinary) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `chembros-pharma/${safeFolder}`,
          resource_type: resourceType,
          type: privateStorage ? 'authenticated' : 'upload',
          use_filename: true,
          unique_filename: true
        },
        (error, result) => {
          if (error) return reject(error);
          return resolve({
            url: privateStorage ? '' : result.secure_url,
            publicId: result.public_id,
            storageKey: privateStorage ? `cloudinary:${result.public_id}` : '',
            filename: displayFilename,
            mimetype: file.mimetype,
            size: file.size
          });
        }
      );
      stream.end(file.buffer);
    });
  }

  const rootDir = privateStorage ? privateUploadsRoot : uploadsRoot;
  const targetDir = path.resolve(rootDir, safeFolder);
  if (!targetDir.startsWith(rootDir)) {
    throw new Error('Invalid upload target directory');
  }
  fs.mkdirSync(targetDir, { recursive: true });
  const safeName = sanitizeDiskFilename(file.originalname);
  const fullPath = path.join(targetDir, safeName);
  fs.writeFileSync(fullPath, file.buffer);

  const relativeKey = `${safeFolder}/${safeName}`;
  return {
    url: privateStorage ? '' : `/uploads/${relativeKey}`,
    publicId: '',
    storageKey: privateStorage ? relativeKey : '',
    filename: displayFilename,
    mimetype: file.mimetype,
    size: file.size
  };
};

export const resolvePrivateAttachmentPath = (storageKey = '') => {
  if (!storageKey || storageKey.startsWith('cloudinary:')) return null;
  const candidate = path.resolve(privateUploadsRoot, storageKey);
  if (!candidate.startsWith(privateUploadsRoot + path.sep)) {
    return null;
  }
  return fs.existsSync(candidate) ? candidate : null;
};

export const getPrivateAttachmentDownloadUrl = (publicId) => {
  if (!publicId || !configureCloudinary()) return null;
  return cloudinary.url(publicId, {
    resource_type: 'raw',
    type: 'authenticated',
    sign_url: true,
    attachment: true,
    expires_at: Math.floor(Date.now() / 1000) + 120
  });
};

export const deleteStoredAsset = async ({ publicId, url, storageKey, resourceType = 'image' } = {}) => {
  if (publicId && configureCloudinary()) {
    try {
      const isAuth = String(storageKey || '').startsWith('cloudinary:');
      await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
        ...(isAuth ? { type: 'authenticated' } : {})
      });
    } catch (err) {
      console.warn('Cloudinary asset deletion warning:', err.message);
    }
    return;
  }

  if (storageKey && !storageKey.startsWith('cloudinary:')) {
    const candidate = path.resolve(privateUploadsRoot, storageKey);
    if (candidate.startsWith(privateUploadsRoot + path.sep) && fs.existsSync(candidate)) {
      try {
        fs.unlinkSync(candidate);
      } catch (err) {
        console.warn('Private asset deletion warning:', err.message);
      }
    }
    return;
  }

  if (url && url.startsWith('/uploads/')) {
    const relative = url.replace(/^\/uploads\//, '');
    const candidate = path.resolve(uploadsRoot, relative);
    if (candidate.startsWith(uploadsRoot + path.sep) && fs.existsSync(candidate)) {
      try {
        fs.unlinkSync(candidate);
      } catch (err) {
        console.warn('Local asset deletion warning:', err.message);
      }
    }
  }
};
