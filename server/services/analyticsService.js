import crypto from 'crypto';

const BOT_PATTERNS = [
  'bot',
  'crawler',
  'spider',
  'slurp',
  'bingpreview',
  'lighthouse',
  'headlesschrome',
  'phantomjs',
  'curl/',
  'wget/',
  'python-requests',
  'facebookexternalhit',
  'whatsapp',
  'pingdom',
  'uptimerobot'
];

const SEARCH_HOSTS = ['google.', 'bing.com', 'yahoo.com', 'duckduckgo.com', 'baidu.com', 'yandex.', 'ecosia.org'];
const SOCIAL_HOSTS = ['linkedin.com', 'lnkd.in', 'twitter.com', 'x.com', 't.co', 'facebook.com', 'instagram.com', 'wechat'];

export const isBotUserAgent = (userAgent = '') => {
  const ua = String(userAgent).toLowerCase();
  if (!ua) return false;
  return BOT_PATTERNS.some((pattern) => ua.includes(pattern));
};

export const detectDeviceCategory = (userAgent = '') => {
  const ua = String(userAgent).toLowerCase();
  if (/(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk)/i.test(ua)) {
    return 'tablet';
  }
  if (/(mobi|iphone|ipod|android.*mobile|blackberry|opera mini|iemobile|wpdesktop)/i.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
};

export const classifyTrafficSource = (referrer = '', currentHost = '') => {
  if (!referrer) {
    return { referrerHost: 'direct', trafficSource: 'direct' };
  }
  try {
    const refUrl = new URL(referrer);
    const host = refUrl.hostname.toLowerCase();
    if (!host || (currentHost && host === currentHost.toLowerCase())) {
      return { referrerHost: 'direct', trafficSource: 'direct' };
    }
    if (SEARCH_HOSTS.some((s) => host.includes(s))) {
      return { referrerHost: host, trafficSource: 'search' };
    }
    if (SOCIAL_HOSTS.some((s) => host.includes(s))) {
      return { referrerHost: host, trafficSource: 'social' };
    }
    return { referrerHost: host, trafficSource: 'referral' };
  } catch {
    return { referrerHost: 'direct', trafficSource: 'direct' };
  }
};

export const createVisitorHash = ({ ip = '', userAgent = '', visitorToken = '' }) => {
  const salt = process.env.ANALYTICS_SALT || 'chembros-privacy-analytics-salt';
  const base = visitorToken ? `token:${visitorToken}` : `net:${ip}|${userAgent}`;
  return crypto.createHash('sha256').update(`${salt}:${base}`).digest('hex');
};

export const getDateRange = (range = '30d') => {
  const now = new Date();
  const start = new Date(now);

  switch (range) {
    case 'today':
      start.setHours(0, 0, 0, 0);
      return { startDate: start, endDate: now, dateFormat: '%Y-%m-%d %H:00', rangeKey: 'today' };
    case '7d':
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      return { startDate: start, endDate: now, dateFormat: '%Y-%m-%d', rangeKey: '7d' };
    case '90d':
      start.setDate(start.getDate() - 89);
      start.setHours(0, 0, 0, 0);
      return { startDate: start, endDate: now, dateFormat: '%Y-%m-%d', rangeKey: '90d' };
    case 'year':
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      return { startDate: start, endDate: now, dateFormat: '%Y-%m', rangeKey: 'year' };
    case '30d':
    default:
      start.setDate(start.getDate() - 29);
      start.setHours(0, 0, 0, 0);
      return { startDate: start, endDate: now, dateFormat: '%Y-%m-%d', rangeKey: '30d' };
  }
};
