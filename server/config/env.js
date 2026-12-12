const PLACEHOLDER_SECRETS = new Set([
  'replace-with-a-strong-random-64-char-secret',
  'chembros-local-dev-jwt-secret-change-in-production-9f8e7d6c',
  'test-jwt-secret-key',
  'changeme',
  'secret'
]);

const normalizeOrigin = (rawUrl) => {
  const trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
  const parsed = new URL(trimmed);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`Invalid URL protocol: ${trimmed}`);
  }
  return parsed.origin;
};

const normalizeSiteUrl = (rawUrl) => {
  const trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
  const parsed = new URL(trimmed);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`Invalid PUBLIC_SITE_URL protocol: ${trimmed}`);
  }
  return `${parsed.origin}${parsed.pathname === '/' ? '' : parsed.pathname}`;
};

let cachedConfig = null;

export const validateEnv = ({ forceReload = false } = {}) => {
  if (cachedConfig && !forceReload) {
    return cachedConfig;
  }

  const nodeEnv = ['development', 'production', 'test'].includes(process.env.NODE_ENV)
    ? process.env.NODE_ENV
    : 'development';
  const isProd = nodeEnv === 'production';
  const isTest = nodeEnv === 'test';

  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Environment error: PORT must be an integer between 1 and 65535.');
  }

  const mongodbUri = String(
    isTest ? process.env.TEST_MONGODB_URI || process.env.MONGODB_URI || '' : process.env.MONGODB_URI || ''
  ).trim();
  if (!mongodbUri) {
    throw new Error('Environment error: MONGODB_URI is required.');
  }
  if (!/^mongodb(\+srv)?:\/\//i.test(mongodbUri)) {
    throw new Error('Environment error: MONGODB_URI must start with mongodb:// or mongodb+srv://.');
  }
  if (isProd && /(127\.0\.0\.1|localhost)/i.test(mongodbUri) && process.env.ALLOW_LOCAL_DB !== 'true') {
    throw new Error('Environment error: Production MONGODB_URI cannot point to localhost.');
  }
  if (isProd && /^mongodb:\/\//i.test(mongodbUri) && !/(tls=true|ssl=true)/i.test(mongodbUri) && process.env.ALLOW_INSECURE_MONGO_TLS !== 'true') {
    throw new Error('Environment error: Production standard mongodb:// URI must enable TLS (tls=true) or use mongodb+srv://.');
  }

  const jwtSecret = String(process.env.JWT_SECRET || '').trim();
  if (!jwtSecret) {
    throw new Error('Environment error: JWT_SECRET is required.');
  }
  if (jwtSecret.length < 32) {
    throw new Error('Environment error: JWT_SECRET must be at least 32 characters long.');
  }
  if (isProd && PLACEHOLDER_SECRETS.has(jwtSecret)) {
    throw new Error('Environment error: Production JWT_SECRET must not use a placeholder or development secret.');
  }

  const jwtExpiresIn = String(process.env.JWT_EXPIRES_IN || '1d').trim();

  const rawClientUrls = String(process.env.CLIENT_URL || (isProd ? '' : 'http://localhost:5173')).trim();
  const allowedOrigins = rawClientUrls
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean)
    .map((u) => normalizeOrigin(u));

  if (isProd && allowedOrigins.length === 0) {
    throw new Error('Environment error: CLIENT_URL is required in production.');
  }

  const rawPublicSiteUrl = String(
    process.env.PUBLIC_SITE_URL || allowedOrigins[0] || (isProd ? '' : 'http://localhost:5173')
  ).trim();
  if (!rawPublicSiteUrl) {
    throw new Error('Environment error: PUBLIC_SITE_URL is required in production.');
  }
  const publicSiteUrl = normalizeSiteUrl(rawPublicSiteUrl);
  if (isProd && !publicSiteUrl.startsWith('https://') && process.env.ALLOW_HTTP_SITE_URL !== 'true') {
    throw new Error('Environment error: PUBLIC_SITE_URL must use https:// in production.');
  }

  const publicOrigin = new URL(publicSiteUrl).origin;
  if (!allowedOrigins.includes(publicOrigin)) {
    allowedOrigins.push(publicOrigin);
  }

  const lowStockThreshold = Number(process.env.LOW_STOCK_THRESHOLD ?? 5);
  if (!Number.isFinite(lowStockThreshold) || lowStockThreshold < 0 || !Number.isInteger(lowStockThreshold)) {
    throw new Error('Environment error: LOW_STOCK_THRESHOLD must be a non-negative integer.');
  }

  const rawTrustProxy = process.env.TRUST_PROXY;
  let trustProxy = false;
  if (rawTrustProxy !== undefined && rawTrustProxy !== '') {
    if (rawTrustProxy === 'true') trustProxy = true;
    else if (rawTrustProxy === 'false') trustProxy = false;
    else if (/^\d+$/.test(rawTrustProxy)) trustProxy = Number(rawTrustProxy);
    else trustProxy = rawTrustProxy;
  }

  const cookieSameSite = ['strict', 'lax', 'none'].includes(String(process.env.COOKIE_SAME_SITE || '').toLowerCase())
    ? String(process.env.COOKIE_SAME_SITE).toLowerCase()
    : 'strict';

  const whatsappNumber = String(process.env.WHATSAPP_NUMBER || '').trim();

  cachedConfig = {
    nodeEnv,
    isProd,
    isTest,
    port,
    mongodbUri,
    jwtSecret,
    jwtExpiresIn,
    allowedOrigins,
    publicSiteUrl,
    lowStockThreshold,
    trustProxy,
    cookieSameSite,
    whatsappNumber
  };

  return cachedConfig;
};

export const getEnvConfig = () => validateEnv();
