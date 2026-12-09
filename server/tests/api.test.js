import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import 'dotenv/config';
import { createApp } from '../app.js';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import InventoryLog from '../models/InventoryLog.js';
import Inquiry from '../models/Inquiry.js';
import Visitor from '../models/Visitor.js';
import PageView from '../models/PageView.js';
import WebsiteContent from '../models/WebsiteContent.js';
import Notification from '../models/Notification.js';
import { getDefaultWebsiteContent } from '../services/defaultContentService.js';

const TEST_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/chembros_pharma_test';

let server;
let baseUrl;
let adminToken;
let createdCategoryId;
let createdProductId;
let createdInquiryId;

test.before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key';
  await mongoose.connect(TEST_URI);

  await Promise.all([
    Admin.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    InventoryLog.deleteMany({}),
    Inquiry.deleteMany({}),
    Visitor.deleteMany({}),
    PageView.deleteMany({}),
    WebsiteContent.deleteMany({}),
    Notification.deleteMany({})
  ]);

  await Admin.create({
    name: 'Test Admin',
    email: 'testadmin@chembros.example',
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
  await Promise.all([
    Admin.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    InventoryLog.deleteMany({}),
    Inquiry.deleteMany({}),
    Visitor.deleteMany({}),
    PageView.deleteMany({}),
    WebsiteContent.deleteMany({}),
    Notification.deleteMany({})
  ]);
  await mongoose.connection.close();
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

test('GET /api/content initializes and returns public site content', async () => {
  const res = await fetch(`${baseUrl}/api/content`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.equal(data.content.hero.translations.en.headline, 'Advancing Pharmaceutical Research Through Precision Chemistry');
  assert.equal(data.content.settings.notifications, undefined);
});

test('Admin authentication guards protected endpoints and issues valid JWT', async () => {
  const unauthRes = await fetch(`${baseUrl}/api/admin/products`);
  assert.equal(unauthRes.status, 401);

  const badLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'testadmin@chembros.example', password: 'WrongPassword' })
  });
  assert.equal(badLoginRes.status, 401);

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'testadmin@chembros.example', password: 'StrongPassword123!' })
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.ok(loginData.token);
  adminToken = loginData.token;

  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(meRes.status, 200);
  const meData = await meRes.json();
  assert.equal(meData.admin.email, 'testadmin@chembros.example');
});

test('Admin can create multilingual category and product, and public catalog reflects active product', async () => {
  const catRes = await fetch(`${baseUrl}/api/admin/categories`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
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
  const catData = await catRes.json();
  createdCategoryId = catData.category._id;

  const form = new FormData();
  form.append('sku', 'CB-TEST-001');
  form.append('category', createdCategoryId);
  form.append('casNumber', '125995-03-1');
  form.append('molecularFormula', 'C33H33FN2O4');
  form.append('molecularWeight', '540.63 g/mol');
  form.append('purity', '>= 98.5%');
  form.append('quantity', '12');
  form.append('minStockLevel', '5');
  form.append('status', 'active');
  form.append(
    'translations',
    JSON.stringify({
      en: { name: 'Atorvastatin Lactone Standard', shortDescription: 'EN summary', description: 'EN full desc' },
      fr: { name: 'Lactone Atorvastatine', shortDescription: 'FR résumé', description: 'FR description' },
      zh: { name: '阿托伐他汀内酯标准品', shortDescription: '中文简介', description: '中文详细说明' }
    })
  );

  const prodRes = await fetch(`${baseUrl}/api/admin/products`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: form
  });
  assert.equal(prodRes.status, 201);
  const prodData = await prodRes.json();
  createdProductId = prodData.product._id;
  assert.equal(prodData.product.stockStatus, 'in_stock');

  const publicRes = await fetch(`${baseUrl}/api/products?search=CB-TEST-001`);
  assert.equal(publicRes.status, 200);
  const publicData = await publicRes.json();
  assert.equal(publicData.products.length, 1);
  assert.equal(publicData.products[0].translations.fr.name, 'Lactone Atorvastatine');

  const slugRes = await fetch(`${baseUrl}/api/products/slug/${prodData.product.slug}`);
  assert.equal(slugRes.status, 200);
});

test('Inventory adjustments update stockStatus automatically and log history & alerts', async () => {
  const lowRes = await fetch(`${baseUrl}/api/admin/inventory/${createdProductId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      actionType: 'decrease',
      amount: 8,
      reason: 'Sample shipment'
    })
  });
  assert.equal(lowRes.status, 200);
  const lowData = await lowRes.json();
  assert.equal(lowData.product.quantity, 4);
  assert.equal(lowData.product.stockStatus, 'low_stock');

  const outRes = await fetch(`${baseUrl}/api/admin/inventory/${createdProductId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      actionType: 'set',
      amount: 0,
      reason: 'Stock depleted'
    })
  });
  assert.equal(outRes.status, 200);
  const outData = await outRes.json();
  assert.equal(outData.product.stockStatus, 'out_of_stock');

  const logsRes = await fetch(`${baseUrl}/api/admin/inventory/logs?productId=${createdProductId}`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(logsRes.status, 200);
  const logsData = await logsRes.json();
  assert.equal(logsData.logs.length, 3);
});

test('Privacy-conscious visitor analytics filters bots, deduplicates refreshes, and counts accurately', async () => {
  const botRes = await fetch(`${baseUrl}/api/analytics/track`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)'
    },
    body: JSON.stringify({ visitorToken: 'bot-1', sessionId: 's-1', path: '/', language: 'en' })
  });
  const botJson = await botRes.json();
  assert.equal(botJson.tracked, false);

  const visit1 = await fetch(`${baseUrl}/api/analytics/track`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    },
    body: JSON.stringify({
      visitorToken: 'visitor-abc',
      sessionId: 'session-1',
      path: '/products/atorvastatin-lactone-standard',
      productId: createdProductId,
      language: 'en'
    })
  });
  assert.equal((await visit1.json()).tracked, true);

  // Refresh same page in short window -> deduplicated
  const refresh = await fetch(`${baseUrl}/api/analytics/track`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    },
    body: JSON.stringify({
      visitorToken: 'visitor-abc',
      sessionId: 'session-1',
      path: '/products/atorvastatin-lactone-standard',
      productId: createdProductId,
      language: 'en'
    })
  });
  assert.equal((await refresh.json()).reason, 'deduplicated');

  // Second page in same session
  const visit2 = await fetch(`${baseUrl}/api/analytics/track`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'
    },
    body: JSON.stringify({
      visitorToken: 'visitor-abc',
      sessionId: 'session-1',
      path: '/services',
      language: 'fr'
    })
  });
  assert.equal((await visit2.json()).tracked, true);

  const overviewRes = await fetch(`${baseUrl}/api/admin/analytics/overview?range=today`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const overview = await overviewRes.json();
  assert.equal(overview.stats.uniqueVisitors, 1);
  assert.equal(overview.stats.totalVisitors, 1);
  assert.equal(overview.stats.totalPageViews, 2);
});

test('Public inquiries save to MongoDB and admin can manage inquiry status and notes', async () => {
  const invalidRes = await fetch(`${baseUrl}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName: 'Dr. Jane', email: 'not-an-email' })
  });
  assert.equal(invalidRes.status, 400);

  const submitRes = await fetch(`${baseUrl}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'quote',
      fullName: 'Dr. Elena Vance',
      companyName: 'Nordic Pharma R&D',
      email: 'elena@nordicpharma.example',
      phone: '+45 33 11 22 33',
      product: createdProductId,
      requiredQuantity: '50 mg',
      projectRequirements: 'Need CoA and 1H-NMR package',
      language: 'en'
    })
  });
  assert.equal(submitRes.status, 201);
  const submitData = await submitRes.json();
  createdInquiryId = submitData.inquiry.id;

  const updateRes = await fetch(`${baseUrl}/api/admin/inquiries/${createdInquiryId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      status: 'in_progress',
      internalNote: 'Feasibility verified by synthesis lead.'
    })
  });
  assert.equal(updateRes.status, 200);
  const updateData = await updateRes.json();
  assert.equal(updateData.inquiry.status, 'in_progress');
  assert.equal(updateData.inquiry.internalNotes.length, 1);
});

test('Sitemap XML exposes multilingual URLs with hreflang alternates', async () => {
  const res = await fetch(`${baseUrl}/sitemap.xml`);
  assert.equal(res.status, 200);
  const xml = await res.text();
  assert.match(xml, /hreflang="en"/);
  assert.match(xml, /hreflang="fr"/);
  assert.match(xml, /hreflang="zh"/);
  assert.match(xml, /atorvastatin-lactone-standard/);
});

test('Admin logout invalidates active JWT session via tokenVersion', async () => {
  const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(logoutRes.status, 200);

  const staleRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(staleRes.status, 401);
});
