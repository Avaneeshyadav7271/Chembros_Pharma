import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnv } from '../config/env.js';
import { computeStockStatus } from '../models/Product.js';
import { sanitizeInputs, parseCookies, verifyCsrfProtection } from '../middleware/securityMiddleware.js';
import { verifyUploadedSignatures } from '../middleware/uploadMiddleware.js';
import { errorHandler } from '../middleware/errorMiddleware.js';
import { createApp } from '../app.js';
import { generateMultilingualSitemap } from '../services/sitemapService.js';
import ProductModel from '../models/Product.js';
import { DEMO_PRODUCTS } from '../../client/src/data/demoProducts.js';
import { safeHref } from '../../client/src/utils/formatters.js';

test('validateEnv rejects missing or weak production secrets and localhost Mongo URI', () => {
  const snapshot = { ...process.env };
  try {
    process.env.NODE_ENV = 'production';
    process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test';
    process.env.JWT_SECRET = 'short';
    process.env.CLIENT_URL = 'https://chembrospharma.com';
    process.env.PUBLIC_SITE_URL = 'https://chembrospharma.com';
    assert.throws(() => validateEnv({ forceReload: true }), /cannot point to localhost/);

    process.env.MONGODB_URI = 'mongodb+srv://user:pass@cluster.mongodb.net/chembros_pharma';
    assert.throws(() => validateEnv({ forceReload: true }), /at least 32 characters/);

    process.env.JWT_SECRET = 'a'.repeat(32);
    const cfg = validateEnv({ forceReload: true });
    assert.equal(cfg.lowStockThreshold, 5);
    assert.equal(cfg.publicSiteUrl, 'https://chembrospharma.com');
  } finally {
    process.env = snapshot;
  }
});

test('computeStockStatus accurately classifies in_stock, low_stock, and out_of_stock', () => {
  assert.equal(computeStockStatus(0, 5), 'out_of_stock');
  assert.equal(computeStockStatus(-2, 5), 'out_of_stock');
  assert.equal(computeStockStatus(1, 5), 'low_stock');
  assert.equal(computeStockStatus(5, 5), 'low_stock');
  assert.equal(computeStockStatus(6, 5), 'in_stock');
  assert.equal(computeStockStatus(4, undefined), 'low_stock');
});

test('sanitizeInputs strips MongoDB $ operators, dotted keys, prototype keys, and query arrays', () => {
  const req = {
    body: {
      email: 'admin@example.com',
      $where: 'malicious',
      nested: { $ne: '', ok: 'yes', 'a.b': 'dot' }
    },
    query: {
      search: ['first', 'second'],
      $gt: '100'
    },
    params: {}
  };
  sanitizeInputs(req, {}, () => {});
  assert.equal(req.body.$where, undefined);
  assert.equal(req.body.nested.$ne, undefined);
  assert.equal(req.body.nested['a.b'], undefined);
  assert.equal(req.body.nested.ok, 'yes');
  assert.equal(req.query.search, 'first');
  assert.equal(req.query.$gt, undefined);
});

test('verifyUploadedSignatures rejects spoofed magic bytes and SVG payloads', () => {
  let err = null;
  verifyUploadedSignatures(
    {
      file: {
        originalname: 'fake.png',
        mimetype: 'image/png',
        buffer: Buffer.from('<svg><script>alert(1)</script></svg>')
      }
    },
    {},
    (e) => {
      err = e;
    }
  );
  assert.ok(err);
  assert.equal(err.statusCode, 400);

  let validErr = null;
  verifyUploadedSignatures(
    {
      file: {
        originalname: 'real.png',
        mimetype: 'image/png',
        buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00])
      }
    },
    {},
    (e) => {
      validErr = e;
    }
  );
  assert.equal(validErr, undefined);
});

test('verifyCsrfProtection rejects mismatched tokens and untrusted origins', () => {
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test';
  process.env.JWT_SECRET = 'b'.repeat(32);
  process.env.CLIENT_URL = 'https://chembrospharma.com';
  process.env.PUBLIC_SITE_URL = 'https://chembrospharma.com';
  validateEnv({ forceReload: true });

  let csrfErr = null;
  verifyCsrfProtection(
    {
      method: 'POST',
      headers: { origin: 'https://evil.example', 'x-csrf-token': 'abc' },
      cookies: { chembros_csrf_token: 'abc' }
    },
    {},
    (e) => {
      csrfErr = e;
    }
  );
  assert.equal(csrfErr.statusCode, 403);

  let okErr = null;
  verifyCsrfProtection(
    {
      method: 'POST',
      headers: { origin: 'https://chembrospharma.com', 'x-csrf-token': 'abc123' },
      cookies: { chembros_csrf_token: 'abc123' }
    },
    {},
    (e) => {
      okErr = e;
    }
  );
  assert.equal(okErr, undefined);
});

test('errorHandler masks internal 500 error details in production', () => {
  const prev = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  let statusSeen = 0;
  let bodySeen = null;
  errorHandler(
    new Error('MongoServerError: secret internal connection detail'),
    { originalUrl: '/api/test', method: 'GET' },
    {
      status(code) {
        statusSeen = code;
        return this;
      },
      json(payload) {
        bodySeen = payload;
      }
    },
    () => {}
  );
  process.env.NODE_ENV = prev;
  assert.equal(statusSeen, 500);
  assert.equal(bodySeen.message, 'Internal server error.');
  assert.equal(bodySeen.stack, undefined);
});

test('HTTP smoke checks without DB: /api/health, /robots.txt, 401 guards, and removed tracking endpoints', async () => {
  process.env.NODE_ENV = 'test';
  process.env.TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/test';
  process.env.JWT_SECRET = 'c'.repeat(32);
  process.env.CLIENT_URL = 'http://localhost:5173';
  process.env.PUBLIC_SITE_URL = 'https://chembrospharma.com';
  validateEnv({ forceReload: true });

  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  try {
    const health = await fetch(`${base}/api/health`);
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('x-robots-tag'), 'noindex, nofollow');

    const robots = await fetch(`${base}/robots.txt`);
    assert.equal(robots.status, 200);
    const robotsText = await robots.text();
    assert.match(robotsText, /Disallow: \/admin/);
    assert.match(robotsText, /Disallow: \/api/);
    assert.match(robotsText, /Sitemap: https:\/\/chembrospharma\.com\/sitemap\.xml/);

    const unauthProductsPost = await fetch(`${base}/api/products`, { method: 'POST' });
    assert.equal(unauthProductsPost.status, 401);

    const unauthStats = await fetch(`${base}/api/inventory/stats`);
    assert.equal(unauthStats.status, 401);

    const unauthInquiriesGet = await fetch(`${base}/api/inquiries`);
    assert.equal(unauthInquiriesGet.status, 401);

    const unauthInquiriesDel = await fetch(`${base}/api/inquiries/507f1f77bcf86cd799439011`, { method: 'DELETE' });
    assert.equal(unauthInquiriesDel.status, 401);

    const trackingTrack = await fetch(`${base}/api/analytics/track`, { method: 'POST' });
    assert.equal(trackingTrack.status, 404);

    const notificationsGet = await fetch(`${base}/api/admin/notifications`);
    assert.equal(notificationsGet.status, 404);

    const uploadsInq = await fetch(`${base}/uploads/inquiries/secret.pdf`);
    assert.equal(uploadsInq.status, 403);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('DEMO_PRODUCTS has exactly 4 realistic items and safeHref blocks javascript: URLs', () => {
  assert.equal(DEMO_PRODUCTS.length, 4);
  for (const item of DEMO_PRODUCTS) {
    assert.equal(item.isDemo, true);
    assert.ok(item.casNumber);
    assert.ok(item.molecularWeight);
    assert.ok(item.images?.[0]?.url.startsWith('/images/'));
  }
  assert.equal(safeHref('javascript:alert(1)'), '#');
  assert.equal(safeHref('https://www.linkedin.com', { allowRelative: false }), 'https://www.linkedin.com');
  assert.equal(safeHref('/products'), '/products');
  assert.equal(parseCookies('a=1; __proto__=bad; chembros_csrf_token=tok').chembros_csrf_token, 'tok');
});

test('generateMultilingualSitemap generates public URLs with hreflang and excludes admin/API routes', async () => {
  process.env.NODE_ENV = 'test';
  process.env.TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/test';
  process.env.JWT_SECRET = 'e'.repeat(32);
  process.env.CLIENT_URL = 'https://chembrospharma.com';
  process.env.PUBLIC_SITE_URL = 'https://chembrospharma.com';
  validateEnv({ forceReload: true });

  const origFind = ProductModel.find;
  ProductModel.find = () => ({
    select: () => ({
      lean: async () => [{ slug: 'sample-api-standard', updatedAt: new Date('2026-12-09T00:00:00Z') }]
    })
  });

  try {
    const xml = await generateMultilingualSitemap();
    assert.match(xml, /<loc>https:\/\/chembrospharma\.com\/<\/loc>/);
    assert.match(xml, /<loc>https:\/\/chembrospharma\.com\/products\/sample-api-standard<\/loc>/);
    assert.match(xml, /<loc>https:\/\/chembrospharma\.com\/en\/products\/sample-api-standard<\/loc>/);
    assert.match(xml, /hreflang="fr"/);
    assert.match(xml, /hreflang="zh"/);
    assert.match(xml, /hreflang="x-default"/);
    assert.doesNotMatch(xml, /\/admin/);
    assert.doesNotMatch(xml, /\/api\//);
    assert.doesNotMatch(xml, /login/);
  } finally {
    ProductModel.find = origFind;
  }
});
