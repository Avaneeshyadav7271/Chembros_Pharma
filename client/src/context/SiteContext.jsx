import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../services/api.js';
import { LANG_STORAGE_KEY, SUPPORTED_LANGUAGES } from '../utils/i18n.js';
import { normalizeContentBranding } from '../utils/formatters.js';

const SiteContext = createContext(null);

export const SiteProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [content, setContent] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSiteData = useCallback(async () => {
    try {
      const [contentRes, categoriesRes] = await Promise.all([
        api.get('/content'),
        api.get('/categories')
      ]);
      const rawContent = contentRes.data?.content || null;
      const fetchedContent = rawContent ? normalizeContentBranding(rawContent) : null;
      setContent(fetchedContent);
      setCategories(categoriesRes.data?.categories || []);

      const hasSavedPref = Boolean(localStorage.getItem(LANG_STORAGE_KEY));
      const pathSeg = window.location.pathname.split('/')[1]?.toLowerCase();
      const hasUrlLang = SUPPORTED_LANGUAGES.includes(pathSeg);
      const serverDefault = fetchedContent?.settings?.defaultLanguage;

      if (!hasSavedPref && !hasUrlLang && serverDefault && SUPPORTED_LANGUAGES.includes(serverDefault)) {
        i18n.changeLanguage(serverDefault);
      }
    } catch {
      // Public translations fall back gracefully if backend is momentarily unreachable
    } finally {
      setLoading(false);
    }
  }, [i18n]);

  useEffect(() => {
    fetchSiteData();
  }, [fetchSiteData]);

  const enabledLanguages = content?.settings?.enabledLanguages?.length
    ? content.settings.enabledLanguages
    : ['en', 'fr', 'zh'];

  return (
    <SiteContext.Provider
      value={{
        content,
        categories,
        loading,
        enabledLanguages,
        refreshSiteData: fetchSiteData
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
};
