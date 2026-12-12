export const normalizeBrandString = (text) => {
  if (typeof text !== 'string') return text;
  return text
    .replace(/CHEMBROS LIFESCIENCES/g, 'CHEMBROS PHARMA')
    .replace(/Chembros Lifesciences/gi, 'Chembros Pharma');
};

export const normalizeContentBranding = (node) => {
  if (typeof node === 'string') return normalizeBrandString(node);
  if (Array.isArray(node)) return node.map(normalizeContentBranding);
  if (node && typeof node === 'object') {
    const out = {};
    for (const [key, val] of Object.entries(node)) {
      if (key === 'name' && typeof val === 'string' && val.trim().toLowerCase() === 'chembros') {
        out[key] = 'Chembros Pharma';
      } else {
        out[key] = normalizeContentBranding(val);
      }
    }
    return out;
  }
  return node;
};

export const getLocalizedValue = (translationsObj, lang = 'en', field = 'name', fallback = '') => {
  if (!translationsObj) return fallback;
  return (
    translationsObj?.[lang]?.[field] ||
    translationsObj?.en?.[field] ||
    translationsObj?.fr?.[field] ||
    translationsObj?.zh?.[field] ||
    fallback
  );
};

export const getLocalizedText = (langMap, lang = 'en', fallback = '') => {
  if (!langMap) return fallback;
  if (typeof langMap === 'string') return langMap;
  return langMap?.[lang] || langMap?.en || langMap?.fr || langMap?.zh || fallback;
};

export const safeHref = (url = '', { allowRelative = true, fallback = '#' } = {}) => {
  if (typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    return fallback;
  }
  return fallback;
};

export const resolveAssetUrl = (url = '') => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const apiOrigin = import.meta.env.VITE_API_ORIGIN || '';
  if ((url.startsWith('/uploads/') || url.startsWith('/api/')) && apiOrigin) {
    return `${apiOrigin.replace(/\/$/, '')}${url}`;
  }
  return url;
};

export const formatDate = (value, lang = 'en') => {
  if (!value) return '—';
  const locale = lang === 'zh' ? 'zh-CN' : lang === 'fr' ? 'fr-FR' : 'en-US';
  return new Date(value).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (value, lang = 'en') => {
  if (!value) return '—';
  const locale = lang === 'zh' ? 'zh-CN' : lang === 'fr' ? 'fr-FR' : 'en-US';
  return new Date(value).toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
