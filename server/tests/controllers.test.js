import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcrypt';
import { validateEnv } from '../config/env.js';
import { createApp } from '../app.js';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Product, { computeStockStatus } from '../models/Product.js';
import Inquiry from '../models/Inquiry.js';
import WebsiteContent from '../models/WebsiteContent.js';
import { getDefaultWebsiteContent } from '../services/defaultContentService.js';

const makeQuery = (resultPromise) => {
  const q = {
    select() { return q; },
    populate() { return q; },
    sort() { return q; },
    skip() { return q; },
    limit() { return q; },
    lean() { return q; },
    then(resolve, reject) {
      return Promise.resolve(resultPromise()).then(resolve, reject);
    }
  };
  return q;
};

test('End-to-end HTTP controller suite (mocked Mongoose store) verifies Auth, Product CRUD, Stock Stats, Inquiries, Policies, Sitemap & Security', async () => {
  process.env.NODE_ENV = 'test';
  process.env.TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/chembros_mock_test';
  process.env.JWT_SECRET = 'controller-test-jwt-secret-key-at-least-32-chars!';
  process.env.CLIENT_URL = 'http://localhost:5173';
  process.env.PUBLIC_SITE_URL = 'https://chembrospharma.com';
  process.env.LOW_STOCK_THRESHOLD = '5';
  validateEnv({ forceReload: true });

  const adminPasswordHash = await bcrypt.hash('StrongPassword123!', 10);
  const adminDoc = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Test Admin',
    email: 'admin@chembrospharma.com',
    password: adminPasswordHash,
    role: 'super_admin',
    isActive: true,
    tokenVersion: 0,
    lastLoginAt: null,
    comparePassword: async (candidate) => bcrypt.compare(candidate, adminDoc.password),
    save: async () => adminDoc
  };

  const categoryDoc = {
    _id: '507f1f77bcf86cd799439022',
    slug: 'impurity-standards',
    isActive: true,
    translations: {
      en: { name: 'Impurity Standards', description: 'Ref standards' },
      fr: { name: "Étalons d'Impuretés", description: 'Ref standards' },
      zh: { name: '杂质对照品', description: 'Ref standards' }
    }
  };

  const productsStore = [];
  const inquiriesStore = [];
  const defaultContent = getDefaultWebsiteContent();

  // Save originals to restore cleanly
  const orig = {
    AdminFindOne: Admin.findOne,
    AdminFindById: Admin.findById,
    AdminFindByIdAndUpdate: Admin.findByIdAndUpdate,
    CategoryFind: Category.find,
    CategoryFindById: Category.findById,
    CategoryFindOne: Category.findOne,
    ProductFind: Product.find,
    ProductFindOne: Product.findOne,
    ProductFindById: Product.findById,
    ProductCountDocuments: Product.countDocuments,
    ProductCreate: Product.create,
    ProductDeleteOne: Product.deleteOne,
    InquiryFind: Inquiry.find,
    InquiryFindById: Inquiry.findById,
    InquiryCountDocuments: Inquiry.countDocuments,
    InquiryCreate: Inquiry.create,
    InquiryDeleteOne: Inquiry.deleteOne,
    WebsiteContentFindOne: WebsiteContent.findOne,
    WebsiteContentCreate: WebsiteContent.create
  };

  const wrapProductDoc = (raw) => {
    const doc = { ...raw };
    doc.stockStatus = computeStockStatus(doc.quantity, doc.minStockLevel);
    doc.save = async () => {
      doc.stockStatus = computeStockStatus(doc.quantity, doc.minStockLevel);
      doc.updatedAt = new Date();
      const idx = productsStore.findIndex((p) => String(p._id) === String(doc._id));
      if (idx !== -1) productsStore[idx] = doc;
      return doc;
    };
    return doc;
  };

  Admin.findOne = (q) => makeQuery(() => (q.email === adminDoc.email ? adminDoc : null));
  Admin.findById = (id) => makeQuery(() => (String(id) === String(adminDoc._id) ? adminDoc : null));
  Admin.findByIdAndUpdate = async (id, upd) => {
    if (String(id) === String(adminDoc._id) && upd.$inc?.tokenVersion) {
      adminDoc.tokenVersion += upd.$inc.tokenVersion;
    }
    return adminDoc;
  };

  Category.find = () => makeQuery(() => [categoryDoc]);
  Category.findById = (id) => makeQuery(() => (String(id) === String(categoryDoc._id) ? categoryDoc : null));
  Category.findOne = (q) => makeQuery(() => (q.slug === categoryDoc.slug ? categoryDoc : null));

  Product.find = (filter = {}) =>
    makeQuery(() => {
      return productsStore
        .filter((p) => (!filter.status || p.status === filter.status))
        .filter((p) => (!filter.stockStatus || p.stockStatus === filter.stockStatus))
        .map((p) => ({ ...p, category: categoryDoc }));
    });
  Product.findOne = (filter = {}) =>
    makeQuery(() => {
      const found = productsStore.find((p) => {
        if (filter._id && String(p._id) !== String(filter._id)) return false;
        if (filter.slug && p.slug !== filter.slug) return false;
        if (filter.status && p.status !== filter.status) return false;
        return true;
      });
      return found ? { ...found, category: categoryDoc } : null;
    });
  Product.findById = (id) =>
    makeQuery(() => {
      const found = productsStore.find((p) => String(p._id) === String(id));
      return found ? wrapProductDoc({ ...found, category: categoryDoc }) : null;
    });
  Product.countDocuments = async (filter = {}) =>
    productsStore.filter((p) => (!filter.status || p.status === filter.status)).length;
  Product.create = async (data) => {
    const id = `507f1f77bcf86cd799439${String(productsStore.length + 100).slice(0, 3)}`;
    const created = wrapProductDoc({
      _id: id,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    productsStore.push(created);
    return created;
  };
  Product.deleteOne = async (filter) => {
    const idx = productsStore.findIndex((p) => String(p._id) === String(filter._id));
    if (idx !== -1) productsStore.splice(idx, 1);
  };

  Inquiry.find = () => makeQuery(() => [...inquiriesStore]);
  Inquiry.findById = (id) =>
    makeQuery(() => inquiriesStore.find((i) => String(i._id) === String(id)) || null);
  Inquiry.countDocuments = async () => inquiriesStore.length;
  Inquiry.create = async (data) => {
    const id = `507f1f77bcf86cd799439${String(inquiriesStore.length + 500).slice(0, 3)}`;
    const doc = {
      _id: id,
      inquiryNumber: `INQ-2026-${id.slice(-6).toUpperCase()}`,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
      save: async () => doc
    };
    inquiriesStore.push(doc);
    return doc;
  };
  Inquiry.deleteOne = async (filter) => {
    const idx = inquiriesStore.findIndex((i) => String(i._id) === String(filter._id));
    if (idx !== -1) inquiriesStore.splice(idx, 1);
  };

  WebsiteContent.findOne = () => makeQuery(() => ({ toObject: () => JSON.parse(JSON.stringify(defaultContent)) }));
  WebsiteContent.create = async (d) => ({ toObject: () => JSON.parse(JSON.stringify(d)) });

  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Login -> HttpOnly cookie + CSRF
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@chembrospharma.com', password: 'StrongPassword123!' })
    });
    assert.equal(loginRes.status, 200);
    const loginJson = await loginRes.json();
    assert.equal(loginJson.token, undefined);
    const csrfToken = loginJson.csrfToken;
    const cookieHeader = (loginRes.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ');
    assert.match(cookieHeader, /chembros_admin_jwt=/);

    // 2. Content & Policies check
    const contentRes = await fetch(`${baseUrl}/api/content`);
    assert.equal(contentRes.status, 200);
    const contentJson = await contentRes.json();
    assert.match(contentJson.content.legal.privacyPolicy.en, /Digital Personal Data Protection Act, 2023/);
    assert.match(contentJson.content.legal.privacyPolicy.en, /enquiries@chembrospharma\.com/);
    assert.match(contentJson.content.legal.terms.en, /research, analytical, and development use only/i);
    assert.equal(contentJson.content.settings.notifications, undefined);

    // 3. Create 3 products (in_stock: 10, low_stock: 5, out_of_stock: 0) with valid PNG upload on first
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
    const form1 = new FormData();
    form1.append('sku', 'CB-101');
    form1.append('category', categoryDoc._id);
    form1.append('quantity', '10');
    form1.append('minStockLevel', '5');
    form1.append('price', '420');
    form1.append('showPrice', 'true');
    form1.append('status', 'active');
    form1.append('translations', JSON.stringify({ en: { name: 'Compound Alpha', shortDescription: 'Alpha' } }));
    form1.append('images', new File([validPng], 'alpha.png', { type: 'image/png' }));

    const create1 = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { Cookie: cookieHeader, 'X-CSRF-Token': csrfToken },
      body: form1
    });
    assert.equal(create1.status, 201);
    const prod1 = (await create1.json()).product;
    assert.equal(prod1.stockStatus, 'in_stock');

    const create2 = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({
        sku: 'CB-102',
        category: categoryDoc._id,
        quantity: 5,
        status: 'active',
        translations: { en: { name: 'Compound Beta' } }
      })
    });
    assert.equal(create2.status, 201);
    const prod2 = (await create2.json()).product;
    assert.equal(prod2.stockStatus, 'low_stock');

    const create3 = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({
        sku: 'CB-103',
        category: categoryDoc._id,
        quantity: 0,
        status: 'active',
        translations: { en: { name: 'Compound Gamma' } }
      })
    });
    assert.equal(create3.status, 201);
    assert.equal((await create3.json()).product.stockStatus, 'out_of_stock');

    // 4. Stock monitoring stats & dashboard KPIs
    const statsRes = await fetch(`${baseUrl}/api/inventory/stats`, {
      headers: { Cookie: cookieHeader }
    });
    assert.equal(statsRes.status, 200);
    const statsJson = await statsRes.json();
    assert.deepEqual(statsJson.stats, {
      totalProducts: 3,
      inStockProducts: 1,
      lowStockProducts: 1,
      outOfStockProducts: 1,
      availableStockQuantity: 15,
      lowStockThreshold: 5,
      totalInquiries: 0
    });

    // Update product 1 quantity to 3 via Product Update -> becomes low_stock, total available 8
    const updRes = await fetch(`${baseUrl}/api/products/${prod1._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ quantity: 3 })
    });
    assert.equal(updRes.status, 200);
    assert.equal((await updRes.json()).product.stockStatus, 'low_stock');

    const statsAfter = (await (await fetch(`${baseUrl}/api/inventory/stats`, { headers: { Cookie: cookieHeader } })).json()).stats;
    assert.equal(statsAfter.inStockProducts, 0);
    assert.equal(statsAfter.lowStockProducts, 2);
    assert.equal(statsAfter.availableStockQuantity, 8);

    // 5. Inquiry submission with PDF attachment -> private storage + view + download + delete
    const inqForm = new FormData();
    inqForm.append('type', 'quote');
    inqForm.append('fullName', 'Dr. Arjun Mehta');
    inqForm.append('email', 'arjun@biolab.in');
    inqForm.append('product', prod1._id);
    inqForm.append('requiredQuantity', '25 mg');
    inqForm.append('projectRequirements', 'NMR & CoA needed');
    inqForm.append('attachment', new File([Buffer.from('%PDF-1.4\n%EOF')], 'structure.pdf', { type: 'application/pdf' }));

    const inqPost = await fetch(`${baseUrl}/api/inquiries`, { method: 'POST', body: inqForm });
    assert.equal(inqPost.status, 201);
    const inqId = (await inqPost.json()).inquiry.id;

    // Unauthenticated inquiry listing & attachment blocked
    assert.equal((await fetch(`${baseUrl}/api/inquiries`)).status, 401);
    assert.equal((await fetch(`${baseUrl}/api/inquiries/${inqId}/attachment`)).status, 401);

    // Authenticated view & download
    const inqGet = await fetch(`${baseUrl}/api/inquiries/${inqId}`, { headers: { Cookie: cookieHeader } });
    assert.equal(inqGet.status, 200);
    assert.equal((await inqGet.json()).inquiry.fullName, 'Dr. Arjun Mehta');

    const attGet = await fetch(`${baseUrl}/api/inquiries/${inqId}/attachment`, { headers: { Cookie: cookieHeader } });
    assert.equal(attGet.status, 200);
    assert.match(attGet.headers.get('content-disposition') || '', /attachment; filename="structure\.pdf"/);

    // Delete inquiry & product (also cleans up test uploaded files)
    assert.equal(
      (await fetch(`${baseUrl}/api/inquiries/${inqId}`, {
        method: 'DELETE',
        headers: { Cookie: cookieHeader, 'X-CSRF-Token': csrfToken }
      })).status,
      200
    );
    assert.equal(
      (await fetch(`${baseUrl}/api/products/${prod1._id}`, {
        method: 'DELETE',
        headers: { Cookie: cookieHeader, 'X-CSRF-Token': csrfToken }
      })).status,
      200
    );

    // 6. Sitemap XML with active DB products & robots.txt
    const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapXml = await sitemapRes.text();
    assert.match(sitemapXml, /https:\/\/chembrospharma\.com\/products\/compound-beta/);
    assert.doesNotMatch(sitemapXml, /\/admin/);

    // 7. Logout invalidates cookie
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieHeader, 'X-CSRF-Token': csrfToken }
    });
    assert.equal(logoutRes.status, 200);
    assert.equal((await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookieHeader } })).status, 401);
  } finally {
    Object.assign(Admin, {
      findOne: orig.AdminFindOne,
      findById: orig.AdminFindById,
      findByIdAndUpdate: orig.AdminFindByIdAndUpdate
    });
    Object.assign(Category, {
      find: orig.CategoryFind,
      findById: orig.CategoryFindById,
      findOne: orig.CategoryFindOne
    });
    Object.assign(Product, {
      find: orig.ProductFind,
      findOne: orig.ProductFindOne,
      findById: orig.ProductFindById,
      countDocuments: orig.ProductCountDocuments,
      create: orig.ProductCreate,
      deleteOne: orig.ProductDeleteOne
    });
    Object.assign(Inquiry, {
      find: orig.InquiryFind,
      findById: orig.InquiryFindById,
      countDocuments: orig.InquiryCountDocuments,
      create: orig.InquiryCreate,
      deleteOne: orig.InquiryDeleteOne
    });
    Object.assign(WebsiteContent, {
      findOne: orig.WebsiteContentFindOne,
      create: orig.WebsiteContentCreate
    });
    await new Promise((resolve) => server.close(resolve));
  }
});
