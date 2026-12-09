import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { apiLimiter } from './middleware/rateLimitMiddleware.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';
import { generateMultilingualSitemap } from './services/sitemapService.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import adminProductRoutes from './routes/adminProductRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import adminCategoryRoutes from './routes/adminCategoryRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import inquiryRoutes from './routes/inquiryRoutes.js';
import adminInquiryRoutes from './routes/adminInquiryRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import adminAnalyticsRoutes from './routes/adminAnalyticsRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import adminContentRoutes from './routes/adminContentRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, 'uploads');

export const createApp = () => {
  const app = express();

  fs.mkdirSync(uploadsDir, { recursive: true });
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
  );

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('CORS policy: origin not allowed'));
      },
      credentials: true
    })
  );

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  app.use('/uploads', express.static(uploadsDir));

  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      status: 'ok',
      service: 'chembros-pharma-api',
      timestamp: new Date().toISOString()
    });
  });

  const handleSitemap = async (req, res, next) => {
    try {
      const baseUrl = process.env.PUBLIC_SITE_URL || process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`;
      const xml = await generateMultilingualSitemap(baseUrl);
      res.header('Content-Type', 'application/xml');
      return res.send(xml);
    } catch (err) {
      return next(err);
    }
  };

  app.get('/sitemap.xml', handleSitemap);
  app.get('/api/sitemap.xml', handleSitemap);

  app.use('/api', apiLimiter);

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/admin/products', adminProductRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/admin/categories', adminCategoryRoutes);
  app.use('/api/admin/inventory', inventoryRoutes);
  app.use('/api/inquiries', inquiryRoutes);
  app.use('/api/admin/inquiries', adminInquiryRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/admin/analytics', adminAnalyticsRoutes);
  app.use('/api/content', contentRoutes);
  app.use('/api/admin/content', adminContentRoutes);
  app.use('/api/admin/settings', settingsRoutes);
  app.use('/api/admin/notifications', notificationRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
