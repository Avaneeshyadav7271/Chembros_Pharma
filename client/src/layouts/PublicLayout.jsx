import React, { useEffect } from 'react';
import { Outlet, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PublicHeader from '../components/public/PublicHeader.jsx';
import PublicFooter from '../components/public/PublicFooter.jsx';
import WhatsAppButton from '../components/public/WhatsAppButton.jsx';
import { SUPPORTED_LANGUAGES, LANG_STORAGE_KEY } from '../utils/i18n.js';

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

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-[#1F2430]">
      <PublicHeader />
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
      <PublicFooter />
      <WhatsAppButton />
    </div>
  );
};

export default PublicLayout;
