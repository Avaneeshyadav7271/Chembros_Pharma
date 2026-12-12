import Product from '../models/Product.js';
import { getEnvConfig } from '../config/env.js';

const STATIC_PUBLIC_PATHS = [
  '/',
  '/about',
  '/services',
  '/products',
  '/research-development',
  '/quality',
  '/contact',
  '/request-quote',
  '/privacy-policy',
  '/terms'
];

const LANGUAGES = ['en', 'fr', 'zh'];

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const generateMultilingualSitemap = async () => {
  const { publicSiteUrl } = getEnvConfig();
  const cleanBase = publicSiteUrl.replace(/\/+$/, '');
  const activeProducts = await Product.find({ status: 'active' }).select('slug updatedAt').lean();

  const paths = [
    ...STATIC_PUBLIC_PATHS.map((p) => ({
      path: p,
      lastmod: new Date().toISOString(),
      priority: p === '/' ? '1.0' : '0.8'
    })),
    ...activeProducts.map((prod) => ({
      path: `/products/${prod.slug}`,
      lastmod: (prod.updatedAt || new Date()).toISOString(),
      priority: '0.7'
    }))
  ];

  const urlNodes = [];

  for (const item of paths) {
    const alternates = LANGUAGES.map((altLang) => {
      const altPath = item.path === '/' ? `/${altLang}` : `/${altLang}${item.path}`;
      return `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${escapeXml(`${cleanBase}${altPath}`)}" />`;
    }).join('\n');
    const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${cleanBase}${item.path}`)}" />`;

    // Default canonical public URL
    urlNodes.push(`  <url>
    <loc>${escapeXml(`${cleanBase}${item.path}`)}</loc>
    <lastmod>${item.lastmod}</lastmod>
    <priority>${item.priority}</priority>
${alternates}
${xDefault}
  </url>`);

    // Localized public URLs (/en/*, /fr/*, /zh/*)
    for (const lang of LANGUAGES) {
      const localizedPath = item.path === '/' ? `/${lang}` : `/${lang}${item.path}`;
      urlNodes.push(`  <url>
    <loc>${escapeXml(`${cleanBase}${localizedPath}`)}</loc>
    <lastmod>${item.lastmod}</lastmod>
    <priority>${item.priority}</priority>
${alternates}
${xDefault}
  </url>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlNodes.join('\n')}
</urlset>`;
};
