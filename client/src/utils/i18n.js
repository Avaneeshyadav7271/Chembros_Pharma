import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslation from '../locales/en/translation.json';
import frTranslation from '../locales/fr/translation.json';
import zhTranslation from '../locales/zh/translation.json';

export const SUPPORTED_LANGUAGES = ['en', 'fr', 'zh'];
export const LANG_STORAGE_KEY = 'chembros_lang';

const getInitialLanguage = () => {
  if (typeof window === 'undefined') return 'en';
  const pathSeg = window.location.pathname.split('/')[1]?.toLowerCase();
  if (SUPPORTED_LANGUAGES.includes(pathSeg)) {
    return pathSeg;
  }
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
  if (saved && SUPPORTED_LANGUAGES.includes(saved)) {
    return saved;
  }
  return 'en';
};

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enTranslation },
    fr: { translation: frTranslation },
    zh: { translation: zhTranslation }
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined' && SUPPORTED_LANGUAGES.includes(lng)) {
    window.localStorage.setItem(LANG_STORAGE_KEY, lng);
    document.documentElement.lang = lng === 'zh' ? 'zh-CN' : lng;
  }
});

export default i18n;
