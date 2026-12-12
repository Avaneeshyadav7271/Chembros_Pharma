# Chembros Pharma — Pharmaceutical Research & Custom Synthesis Platform

A production-oriented MERN-stack corporate pharmaceutical website and simplified administration portal for product management, read-only stock monitoring, and customer inquiry management.

## Architecture Overview

- **Frontend (`client/`)**: React 18, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React, `i18next` / `react-i18next` (`en`, `fr`, `zh`).
- **Backend (`server/`)**: Node.js, Express.js, MongoDB Atlas & Mongoose (`sanitizeFilter`), HttpOnly Cookie JWT Authentication (`tokenVersion` session revocation + CSRF token protection), `bcrypt`, `multer`, Cloudinary SDK (with local disk fallback & private inquiry attachment storage), `express-validator`, Helmet CSP, strict CORS, and Rate Limiting.

### Core Modules
1. **Multilingual Public Website (`/` + `/en/*`, `/fr/*`, `/zh/*`)**:
   - Home, About Us, Services, Products, Product Details, Research & Development, Quality Assurance, Contact Us, Request a Quote, Privacy Policy, and Terms & Conditions.
   - Dynamic `hreflang`, canonical URLs, localized `<title>` & meta descriptions, `robots.txt`, and dynamic XML sitemap (`/sitemap.xml`).
   - Product catalog displaying real MongoDB Atlas products when available, or 4 frontend demo products when the database contains no products (without ever inserting demo products into MongoDB).
2. **Admin Portal (`/admin/login` & `/admin/dashboard`)**:
   - **Dashboard**: Displays Total Products, In-Stock Products, Low-Stock Products, Out-of-Stock Products, and Total Inquiries.
   - **Product Management**: Add, update, view details, delete products (including categories, images, descriptions, reference pricing, and stock quantities).
   - **Stock Overview (Read-Only)**: Displays Total, In-Stock, Low-Stock, Out-of-Stock counts and Available Stock Quantity calculated from database records.
   - **Inquiry Management**: View submitted inquiries, inspect contact details/messages/attachments, and delete inquiries.

---

## Setup & Configuration

### 1. Configure Backend Environment

```bash
cd server
cp .env.example .env
```

Configure `server/.env`:
- `MONGODB_URI`: MongoDB Atlas connection string (`mongodb+srv://...`)
- `JWT_SECRET`: Strong random secret (at least 32 characters; never use dev/example values in production)
- `PUBLIC_SITE_URL` and `CLIENT_URL`: Production HTTPS origin(s), e.g., `https://chembrospharma.com`
- `LOW_STOCK_THRESHOLD`: Default low-stock threshold (default: `5`)
- `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`: Initial administrator credentials used only by `npm run seed`
- *(Optional)* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- *(Optional)* `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` (for admin password reset emails)

### 2. Install & Seed Initial Admin + Categories

```bash
cd server
npm install
npm run seed

cd ../client
npm install
```

`npm run seed` creates only the initial `super_admin` user, primary website configuration, and default product categories (never demo products).

### 3. Build & Run

```bash
# Development (two terminals)
cd server && npm run dev
cd client && npm run dev

# Production build & run
cd client && npm run build
cd ../server && SERVE_CLIENT_DIST=true npm start
```
