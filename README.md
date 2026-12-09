# Chembros Lifesciences — Pharmaceutical Research & Custom Synthesis Platform

A complete, production-ready MERN-stack corporate pharmaceutical website and integrated administration dashboard inspired by institutional pharmaceutical research standards.

## Architecture Overview

- **Frontend (`client/`)**: React 18, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts, `i18next` / `react-i18next` (`en`, `fr`, `zh`).
- **Backend (`server/`)**: Node.js, Express.js, MongoDB & Mongoose, JWT Authentication (`tokenVersion` session revocation), `bcrypt`, `multer`, Cloudinary SDK (with safe local disk fallback), `express-validator`, Helmet, CORS, Rate Limiting, Nodemailer, and PDFKit.

### Core Modules
1. **Multilingual Public Website (`/` + `/en/*`, `/fr/*`, `/zh/*`)**:
   - Home, About Us, Services, Products, Product Details, Research & Development, Quality Assurance, Contact Us, Request a Quote, Privacy Policy, and Terms & Conditions.
   - Dynamic `hreflang`, canonical URLs, localized `<title>` & meta descriptions, and dynamic multilingual XML sitemap (`/sitemap.xml`).
   - Dynamic B2B Product Catalogue with search, category filter, A–Z compound index, availability filter, sorting, pagination, and downloadable TDS/SDS PDFs.
2. **Admin Dashboard (`/admin/login` & `/admin/dashboard`)**:
   - Real-time MongoDB-backed KPIs (Visitors, Unique Visitors, Page Views, Products, Low Stock, Out of Stock, Inquiries) with Recharts trends and date range filters.
   - Full Product CRUD with trilingual (`EN` / `FR` / `ZH`) fields, multi-image uploads, and TDS/SDS PDF uploads.
   - Inventory Management with automatic `in_stock` / `low_stock` / `out_of_stock` status calculation, stock adjustment logs, and low-stock notifications.
   - Privacy-conscious Visitor Analytics (bot filtering, 30s refresh deduplication, hashed visitor tracking without storing plain-text IPs).
   - Customer Inquiry & Quotation Management with status workflow, attachment downloads, and internal notes.
   - Category Management with multilingual titles and bulk product assignment.
   - Website Content CMS & Company Settings (edit homepage, services, R&D, QA, legal policies, contact details, logo, enabled languages, and notification preferences without editing source code).

---

## Prerequisites

- **Node.js**: v20+ (tested on Node v22.17.0)
- **MongoDB**: Local MongoDB Server (8.x) or MongoDB Atlas connection string

---

## Setup & Installation

### 1. Configure Backend Environment

```bash
cd server
cp .env.example .env
```

Review `server/.env` and configure:
- `MONGODB_URI`: Your MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/chembros_pharma`)
- `JWT_SECRET`: A strong random string (at least 32+ characters)
- `ANALYTICS_SALT`: A random secret salt for privacy-preserving visitor hashes
- `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`: Initial administrator credentials used by the seed script
- *(Optional)* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (if omitted, uploaded images/PDFs are safely stored locally in `server/uploads/` and served at `/uploads/...`)
- *(Optional)* `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `COMPANY_NOTIFICATION_EMAIL` for email alerts on new customer inquiries and password resets

### 2. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 3. Seed Initial Admin, Categories, Website Content & Sample Reference Standards

```bash
cd server
npm run seed
```

This creates:
- Initial `super_admin` account using `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from `server/.env`
- Complete trilingual `WebsiteContent` configuration
- 5 pharmaceutical reference standard & intermediate categories
- 10 characterized catalog products with chemical structure SVGs and generated TDS & SDS PDF documents

*(Note: Analytics collections `Visitor` and `PageView` are intentionally never pre-seeded so dashboard analytics strictly reflect actual recorded site activity.)*

### 4. Run in Development

Start both servers in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend Vite Dev Server (http://localhost:5173)
cd client
npm run dev
```

Vite automatically proxies `/api`, `/uploads`, and `/sitemap.xml` to `http://localhost:5000`.

### 5. Run Production Build & Automated API Tests

```bash
# Build frontend
cd client
npm run build

# Run backend API integration tests
cd ../server
node --test tests/api.test.js
```

---

## Key URLs

- **Public Website**: `http://localhost:5173/` (also `/en/`, `/fr/`, `/zh/`)
- **Admin Login**: `http://localhost:5173/admin/login`
- **Admin Dashboard**: `http://localhost:5173/admin/dashboard`
- **Multilingual Sitemap**: `http://localhost:5000/sitemap.xml`
- **API Health Check**: `http://localhost:5000/api/health`
