import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { cloudinary, configureCloudinary } from '../config/cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, '..', 'uploads');

const sanitizeFilename = (originalName = 'file') => {
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, '');
  const base = path
    .basename(originalName, path.extname(originalName))
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 50) || 'asset';
  const suffix = crypto.randomBytes(6).toString('hex');
  return `${Date.now()}-${suffix}-${base}${ext}`;
};

export const uploadBuffer = async (file, folder = 'general', resourceType = 'auto') => {
  if (!file || !file.buffer) {
    throw new Error('No file buffer provided for upload');
  }

  const useCloudinary = configureCloudinary();
  if (useCloudinary) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `chembros-pharma/${folder}`,
          resource_type: resourceType,
          use_filename: true,
          unique_filename: true
        },
        (error, result) => {
          if (error) return reject(error);
          return resolve({
            url: result.secure_url,
            publicId: result.public_id,
            filename: file.originalname,
            mimetype: file.mimetype,
            size: file.size
          });
        }
      );
      stream.end(file.buffer);
    });
  }

  const targetDir = path.join(uploadsRoot, folder);
  fs.mkdirSync(targetDir, { recursive: true });
  const safeName = sanitizeFilename(file.originalname);
  const fullPath = path.join(targetDir, safeName);
  fs.writeFileSync(fullPath, file.buffer);

  return {
    url: `/uploads/${folder}/${safeName}`,
    publicId: '',
    filename: file.originalname,
    mimetype: file.mimetype,
    size: file.size
  };
};

export const deleteStoredAsset = async ({ publicId, url, resourceType = 'image' } = {}) => {
  if (publicId && configureCloudinary()) {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (err) {
      console.warn('Cloudinary asset deletion warning:', err.message);
    }
    return;
  }

  if (url && url.startsWith('/uploads/')) {
    const relative = url.replace(/^\/uploads\//, '');
    const candidate = path.resolve(uploadsRoot, relative);
    if (candidate.startsWith(uploadsRoot) && fs.existsSync(candidate)) {
      try {
        fs.unlinkSync(candidate);
      } catch (err) {
        console.warn('Local asset deletion warning:', err.message);
      }
    }
  }
};
