import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import 'dotenv/config';
import { validateEnv } from '../config/env.js';
import { createApp } from '../app.js';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Inquiry from '../models/Inquiry.js';
import WebsiteContent from '../models/WebsiteContent.js';
import { getDefaultWebsiteContent } from '../services/defaultContentService.js';

const TEST_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/chembros_pharma_test';

let server;
let baseUrl;
let adminCookie = '';
let csrfToken = '';
let createdCategoryId;
let createdProductId;
let createdInquiryId;

const extractCookies = (res) => {
  const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  return raw.map((c) => c.split(';')[0]).join('; ');
};

test.before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.TEST_MONGODB_URI = TEST_URI;
  process.env.JWT_SECRET = process.env.JWT_SECRET?.length >= 32
    ? process.env.JWT_SECRET
    : 'test-suite-random-jwt-secret-key-min-32-chars!';
  process.env.PUBLIC_SITE_URL = 'https://chembrospharma.com';
  process.env.CLIENT_URL = 'http://localhost:5173';
  process.env.LOW_STOCK_THRESHOLD = '5';
  validateEnv({ forceReload: true });

  await mongoose.connect(TEST_URI, { serverSelectionTimeoutMS: 5000 });

  await Promise.all([
    Admin.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Inquiry.deleteMany({}),
    WebsiteContent.deleteMany({})
  ]);

  await Admin.create({
    name: 'Test Admin',
    email: 'testadmin@chembrospharma.example',
    password: 'StrongPassword123!',
    role: 'super_admin'
  });

  await WebsiteContent.create(getDefaultWebsiteContent());

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (mongoose.connection.readyState === 1) {
    await Promise.all([
      Admin.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Inquiry.deleteMany({}),
      WebsiteContent.deleteMany({})
    ]);
    await mongoose.connection.close();
  }
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns service status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.equal(data.status, 'ok');
});

test('GET /api/content exposes accurate DPDP privacy policy and omits notifications', async () => {
  const res = await fetch(`${baseUrl}/api/content`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.equal(data.content.settings.notifications, undefined);
  assert.match(data.content.legal.privacyPolicy.en, /Digital Personal Data Protection Act, 2023/);
  assert.match(data.content.legal.privacyPolicy.en, /MongoDB Atlas/);
  assert.match(data.content.legal.privacyPolicy.en, /enquiries@chembrospharma\.com/);
  assert.match(data.content.legal.terms.en, /research, analytical, and development use only/i);
});

test('Admin authentication uses HttpOnly cookie + CSRF protection and guards protected endpoints', async () => {
  const unauthProd = await fetch(`${baseUrl}/api/admin/products`);
  assert.equal(unauthProd.status, 401);

  const unauthStats = await fetch(`${baseUrl}/api/inventory/stats`);
  assert.equal(unauthStats.status, 401);

  const unauthInq = await fetch(`${baseUrl}/api/inquiries`);
  assert.equal(unauthInq.status, 401);

  const badLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'testadmin@chembrospharma.example', password: 'WrongPassword1!' })
  });
  assert.equal(badLoginRes.status, 401);

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'testadmin@chembrospharma.example', password: 'StrongPassword123!' })
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.equal(loginData.token, undefined);
  assert.ok(loginData.csrfToken);
  csrfToken = loginData.csrfToken;
  adminCookie = extractCookies(loginRes);
  assert.match(adminCookie, /chembros_admin_jwt=/);

  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: adminCookie }
  });
  assert.equal(meRes.status, 200);
  const meData = await meRes.json();
  assert.equal(meData.admin.email, 'testadmin@chembrospharma.example');
});

test('CSRF protection rejects state-changing admin requests without X-CSRF-Token', async () => {
  const res = await fetch(`${baseUrl}/api/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminCookie
    },
    body: JSON.stringify({ sku: 'NO-CSRF' })
  });
  assert.equal(res.status, 403);
});

test('Product CRUD and stock classification work end-to-end without tracking or SVG XSS', async () => {
  const catRes = await fetch(`${baseUrl}/api/admin/categories`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminCookie,
      'X-CSRF-Token': csrfToken
    },
    body: JSON.stringify({
      slug: 'impurity-standards',
      translations: {
        en: { name: 'Impurity Standards', description: 'API reference standards' },
        fr: { name: "Étalons d'Impuretés", description: 'Étalons de référence' },
        zh: { name: '杂质对照品', description: '高纯度药物杂质对照品' }
      }
    })
  });
  assert.equal(catRes.status, 201);
  createdCategoryId = (await catRes.json()).category._id;

  // Reject SVG upload
  const svgForm = new FormData();
  svgForm.append('sku', 'CB-SVG-BLOCK');
  svgForm.append('category', createdCategoryId);
  svgForm.append('translations', JSON.stringify({ en: { name: 'SVG Block Test' } }));
  svgForm.append('images', new File(['<svg><script>alert(1)</script></svg>'], 'xss.svg', { type: 'image/svg+xml' }));

  const svgRes = await fetch(`${baseUrl}/api/products`, {
    method: 'POST',
    headers: { Cookie: adminCookie, 'X-CSRF-Token': csrfToken },
    body: svgForm
  });
  assert.equal(svgRes.status, 400);

  // Create real product
  const form = new FormData();
  form.append('sku', 'CB-TEST-001');
  form.append('category', createdCategoryId);
  form.append('casNumber', '125995-03-1');
  form.append('molecularFormula', 'C33H33FN2O4');
  form.append('molecularWeight', '540.63 g/mol');
  form.append('purity', '>= 98.5%');
  form.append('quantity', '12');
  form.append('minStockLevel', '5');
  form.append('price', '350');
  form.append('showPrice', 'true');
  form.append('status', 'active');
  form.append(
    'translations',
    JSON.stringify({
      en: { name: 'Atorvastatin Lactone Standard', shortDescription: 'EN summary', description: 'EN full desc' },
      fr: { name: 'Lactone Atorvastatine', shortDescription: 'FR résumé', description: 'FR description' },
      zh: { name: '阿托伐他汀内酯标准品', shortDescription: '中文简介', description: '中文详细说明' }
    })
  );

  const prodRes = await fetch(`${baseUrl}/api/products`, {
    method: 'POST',
    headers: { Cookie: adminCookie, 'X-CSRF-Token': csrfToken },
    body: form
  });
  assert.equal(prodRes.status, 201);
  const prodData = await prodRes.json();
  createdProductId = prodData.product._id;
  assert.equal(prodData.product.stockStatus, 'in_stock');

  // Update quantity via PUT /api/products/:id to low_stock (<= 5)
  const lowUpdate = await fetch(`${baseUrl}/api/products/${createdProductId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminCookie,
      'X-CSRF-Token': csrfToken
    },
    body: JSON.stringify({ quantity: 4 })
  });
  assert.equal(lowUpdate.status, 200);
  assert.equal((await lowUpdate.json()).product.stockStatus, 'low_stock');

  // Check read-only /api/inventory/stats
  const statsRes = await fetch(`${baseUrl}/api/inventory/stats`, {
    headers: { Cookie: adminCookie }
  });
  assert.equal(statsRes.status, 200);
  const statsData = await statsRes.json();
  assert.equal(statsData.stats.totalProducts, 1);
  assert.equal(statsData.stats.lowStockProducts, 1);
  assert.equal(statsData.stats.availableStockQuantity, 4);
});

test('Removed tracking, inventory-adjustment, notification, and inquiry-edit routes return 404', async () => {
  const analyticsRes = await fetch(`${baseUrl}/api/analytics/track`, { method: 'POST' });
  assert.equal(analyticsRes.status, 404);

  const invLogsRes = await fetch(`${baseUrl}/api/admin/inventory/logs`, {
    headers: { Cookie: adminCookie }
  });
  assert.equal(invLogsRes.status, 404);

  const invPatchRes = await fetch(`${baseUrl}/api/admin/inventory/${createdProductId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: adminCookie, 'X-CSRF-Token': csrfToken },
    body: JSON.stringify({ quantity: 100 })
  });
  assert.equal(invPatchRes.status, 404);

  const notifRes = await fetch(`${baseUrl}/api/admin/notifications`, {
    headers: { Cookie: adminCookie }
  });
  assert.equal(notifRes.status, 404);
});

test('Inquiries store privately, require auth for view/attachment/delete, and disallow editing', async () => {
  const pdfHeader = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
  const form = new FormData();
  form.append('type', 'quote');
  form.append('fullName', 'Dr. Elena Vance');
  form.append('companyName', 'Nordic Pharma R&D');
  form.append('email', 'elena@nordicpharma.example');
  form.append('product', createdProductId);
  form.append('requiredQuantity', '50 mg');
  form.append('projectRequirements', 'Need CoA package');
  form.append('attachment', new File([pdfHeader], 'spec.pdf', { type: 'application/pdf' }));

  const submitRes = await fetch(`${baseUrl}/api/inquiries`, {
    method: 'POST',
    body: form
  });
  assert.equal(submitRes.status, 201);
  createdInquiryId = (await submitRes.json()).inquiry.id;

  const listRes = await fetch(`${baseUrl}/api/inquiries`, {
    headers: { Cookie: adminCookie }
  });
  assert.equal(listRes.status, 200);
  const listData = await listRes.json();
  assert.equal(listData.inquiries.length, 1);

  // Attachment cannot be fetched without auth
  const unauthAtt = await fetch(`${baseUrl}/api/inquiries/${createdInquiryId}/attachment`);
  assert.equal(unauthAtt.status, 401);

  // Attachment succeeds with admin auth
  const authAtt = await fetch(`${baseUrl}/api/inquiries/${createdInquiryId}/attachment`, {
    headers: { Cookie: adminCookie }
  });
  assert.equal(authAtt.status, 200);

  // Inquiry editing is disallowed
  const patchInq = await fetch(`${baseUrl}/api/admin/inquiries/${createdInquiryId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: adminCookie, 'X-CSRF-Token': csrfToken },
    body: JSON.stringify({ status: 'completed' })
  });
  assert.equal(patchInq.status, 404);

  const delInq = await fetch(`${baseUrl}/api/inquiries/${createdInquiryId}`, {
    method: 'DELETE',
    headers: { Cookie: adminCookie, 'X-CSRF-Token': csrfToken }
  });
  assert.equal(delInq.status, 200);
});

test('Sitemap XML and robots.txt expose only public routes and exclude admin/API paths', async () => {
  const robotsRes = await fetch(`${baseUrl}/robots.txt`);
  assert.equal(robotsRes.status, 200);
  const robotsTxt = await robotsRes.text();
  assert.match(robotsTxt, /Disallow: \/admin/);
  assert.match(robotsTxt, /Disallow: \/api/);
  assert.match(robotsTxt, /Sitemap: https:\/\/chembrospharma\.com\/sitemap\.xml/);

  const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200);
  const xml = await sitemapRes.text();
  assert.match(xml, /https:\/\/chembrospharma\.com\/products\/atorvastatin-lactone-standard/);
  assert.match(xml, /hreflang="en"/);
  assert.match(xml, /hreflang="fr"/);
  assert.match(xml, /hreflang="zh"/);
  assert.doesNotMatch(xml, /\/admin/);
  assert.doesNotMatch(xml, /\/api\//);
});

test('Admin logout invalidates active session via tokenVersion and clears cookie', async () => {
  const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: adminCookie, 'X-CSRF-Token': csrfToken }
  });
  assert.equal(logoutRes.status, 200);

  const staleRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: adminCookie }
  });
  assert.equal(staleRes.status, 401);
});
