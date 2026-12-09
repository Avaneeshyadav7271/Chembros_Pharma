import React, { useEffect } from 'react';
import { Outlet, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PublicHeader from '../components/public/PublicHeader.jsx';
import PublicFooter from '../components/public/PublicFooter.jsx';
import { SUPPORTED_LANGUAGES, LANG_STORAGE_KEY } from '../utils/i18n.js';
import { stripLangPrefix } from '../hooks/useLocalizedPath.js';
import { trackPageVisit } from '../services/analyticsTracker.js';

const PublicLayout = () => {
  const { lang } = useParams();
  const location = useLocation();
  const { i18n } = useTranslation();

  useEffect(() => {
    if (lang && SUPPORTED_LANGUAGES.includes(lang) && i18n.language !== lang) {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
      i18n.changeLanguage(lang);
    }
  }, [lang, i18n]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const barePath = stripLangPrefix(location.pathname);
    const productMatch = barePath.match(/^\/products\/([^/]+)$/);
    const productSlug = productMatch ? decodeURIComponent(productMatch[1]) : null;

    const timer = setTimeout(() => {
      trackPageVisit({
        path: barePath,
        pageTitle: document.title,
        language: SUPPORTED_LANGUAGES.includes(i18n.language) ? i18n.language : 'en',
        productSlug
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [location.pathname, i18n.language]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-[#303B46]">
      <PublicHeader />
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
};

export default PublicLayout;
