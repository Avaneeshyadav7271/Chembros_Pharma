import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getUrlLangPrefix, stripLangPrefix } from '../../hooks/useLocalizedPath.js';
import { SUPPORTED_LANGUAGES } from '../../utils/i18n.js';

const upsertLink = (rel, href, attrs = {}) => {
  const selectorParts = [`link[rel="${rel}"]`];
  if (attrs.hreflang) {
    selectorParts.push(`[hreflang="${attrs.hreflang}"]`);
  }
  const selector = selectorParts.join('');
  let link = document.head.querySelector(selector);
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    Object.entries(attrs).forEach(([k, v]) => link.setAttribute(k, v));
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

const removeSeoLinks = () => {
  document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((el) => {
    el.remove();
  });
};

const SeoHead = ({ title, description, noindex = false }) => {
  const location = useLocation();
  const { i18n } = useTranslation();
  const lang = SUPPORTED_LANGUAGES.includes(i18n.language) ? i18n.language : 'en';

  useEffect(() => {
    const fullTitle = title ? `${title} | Chembros Pharma` : 'Chembros Pharma';
    document.title = fullTitle;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;

    let metaRobots = document.head.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', noindex ? 'noindex, nofollow' : 'index, follow');

    let metaDesc = document.head.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    if (description) {
      metaDesc.setAttribute('content', description);
    }

    if (noindex) {
      removeSeoLinks();
      return;
    }

    const configuredBase = String(import.meta.env.VITE_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
    const origin = configuredBase || window.location.origin;
    const urlLang = getUrlLangPrefix(location.pathname);
    const barePath = stripLangPrefix(location.pathname);
    const canonicalPath = urlLang
      ? barePath === '/'
        ? `/${urlLang}`
        : `/${urlLang}${barePath}`
      : barePath;
    upsertLink('canonical', `${origin}${canonicalPath}`);

    SUPPORTED_LANGUAGES.forEach((l) => {
      const href = barePath === '/' ? `${origin}/${l}` : `${origin}/${l}${barePath}`;
      upsertLink('alternate', href, { hreflang: l });
    });
    upsertLink('alternate', `${origin}${barePath}`, { hreflang: 'x-default' });
  }, [description, lang, location.pathname, noindex, title]);

  return null;
};

export default SeoHead;
