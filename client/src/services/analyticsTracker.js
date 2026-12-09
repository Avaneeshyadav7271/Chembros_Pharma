import api from './api.js';

const VISITOR_KEY = 'chembros_vid';
const SESSION_KEY = 'chembros_sid';

const randomId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
};

const getVisitorToken = () => {
  let token = localStorage.getItem(VISITOR_KEY);
  if (!token) {
    token = randomId();
    localStorage.setItem(VISITOR_KEY, token);
  }
  return token;
};

const getSessionId = () => {
  let sid = sessionStorage.getItem(SESSION_KEY);
  if (!sid) {
    sid = randomId();
    sessionStorage.setItem(SESSION_KEY, sid);
  }
  return sid;
};

export const trackPageVisit = async ({ path, pageTitle, language, productSlug = null }) => {
  if (!path || path.startsWith('/admin')) return;
  try {
    await api.post('/analytics/track', {
      visitorToken: getVisitorToken(),
      sessionId: getSessionId(),
      path,
      pageTitle,
      language,
      productSlug,
      referrer: document.referrer || ''
    });
  } catch {
    // Analytics failure should never disrupt visitor navigation
  }
};
