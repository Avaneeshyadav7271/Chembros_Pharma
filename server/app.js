import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { getEnvConfig } from './config/env.js';
import { apiLimiter } from './middleware/rateLimitMiddleware.js';
import { attachCookies, sanitizeInputs } from './middleware/securityMiddleware.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';
import { generateMultilingualSitemap } from './services/sitemapService.js';
import AppError from './utils/AppError.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import adminProductRoutes from './routes/adminProductRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import adminCategoryRoutes from './routes/adminCategoryRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import inquiryRoutes from './routes/inquiryRoutes.js';
import adminInquiryRoutes from './routes/adminInquiryRoutes.js';
import contentRoutes from './routes/contentRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, 'uploads');
const privateUploadsDir = path.join(__dirname, 'private_uploads');
const clientDistDir = path.resolve(__dirname, '..', 'client', 'dist');

export const createApp = () => {
  const env = getEnvConfig();
  const app = express();

  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.mkdirSync(privateUploadsDir, { recursive: true });

  app.set('trust proxy', env.trustProxy);
  app.disable('x-powered-by');

  const connectSrc = ["'self'", ...env.allowedOrigins];

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com'],
          connectSrc,
          frameAncestors: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"]
        }
      }
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new AppError('CORS policy: origin not allowed.', 403));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token']
    })
  );

  if (env.nodeEnv !== 'test') {
    app.use(morgan('combined'));
  }

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(attachCookies);
  app.use(sanitizeInputs);

  // Public product/CMS uploads only (inquiry attachments are stored in privateUploadsDir).
  app.use(
    '/uploads',
    (req, res, next) => {
      if (req.path.startsWith('/inquiries')) {
        return next(new AppError('Access denied.', 403));
      }
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      if (req.path.toLowerCase().endsWith('.pdf')) {
        const filename = path.basename(req.path).replace(/[^a-zA-Z0-9._-]/g, '_');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      }
      return next();
    },
    express.static(uploadsDir, { dotfiles: 'deny', index: false })
  );

  app.use('/api', (req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      status: 'ok',
      service: 'chembros-pharma-api',
      timestamp: new Date().toISOString()
    });
  });

  app.get('/robots.txt', apiLimiter, (req, res) => {
    const cleanBase = env.publicSiteUrl.replace(/\/+$/, '');
    const robotsTxt = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /admin/',
      'Disallow: /api',
      'Disallow: /api/',
      'Disallow: /uploads/inquiries/',
      '',
      `Sitemap: ${cleanBase}/sitemap.xml`
    ].join('\n');
    res.type('text/plain').send(robotsTxt);
  });

  const handleSitemap = async (req, res, next) => {
    try {
      const xml = await generateMultilingualSitemap();
      res.header('Content-Type', 'application/xml; charset=utf-8');
      return res.send(xml);
    } catch (err) {
      return next(err);
    }
  };

  app.get('/sitemap.xml', apiLimiter, handleSitemap);
  app.get('/api/sitemap.xml', apiLimiter, handleSitemap);

  app.use('/api', apiLimiter);

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/admin/products', adminProductRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/admin/categories', adminCategoryRoutes);
  app.use('/api/inventory', inventoryRoutes);
  app.use('/api/admin/inventory', inventoryRoutes);
  app.use('/api/inquiries', inquiryRoutes);
  app.use('/api/admin/inquiries', adminInquiryRoutes);
  app.use('/api/content', contentRoutes);

  // Serve compiled SPA & support refresh on client-side routes in production
  const indexHtmlPath = path.join(clientDistDir, 'index.html');
  if (fs.existsSync(indexHtmlPath) && (env.isProd || process.env.SERVE_CLIENT_DIST === 'true')) {
    app.use(express.static(clientDistDir, { index: false }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        return next();
      }
      if (req.path.startsWith('/admin')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      return res.sendFile(indexHtmlPath);
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
