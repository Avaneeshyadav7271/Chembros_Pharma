import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, LANG_STORAGE_KEY } from '../utils/i18n.js';

export const stripLangPrefix = (pathname = '/') => {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length > 0 && SUPPORTED_LANGUAGES.includes(parts[0].toLowerCase())) {
    const rest = parts.slice(1).join('/');
    return rest ? `/${rest}` : '/';
  }
  return pathname || '/';
};

export const getUrlLangPrefix = (pathname = '/') => {
  const first = pathname.split('/').filter(Boolean)[0]?.toLowerCase();
  return SUPPORTED_LANGUAGES.includes(first) ? first : null;
};

export const useLocalizedPath = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { i18n } = useTranslation();

  const currentLang = SUPPORTED_LANGUAGES.includes(i18n.language) ? i18n.language : 'en';
  const urlLang = getUrlLangPrefix(location.pathname);

  const buildPath = useCallback(
    (targetPath = '/') => {
      const cleanTarget = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
      if (urlLang) {
        return cleanTarget === '/' ? `/${urlLang}` : `/${urlLang}${cleanTarget}`;
      }
      return cleanTarget;
    },
    [urlLang]
  );

  const switchLanguage = useCallback(
    (newLang) => {
      if (!SUPPORTED_LANGUAGES.includes(newLang)) return;
      localStorage.setItem(LANG_STORAGE_KEY, newLang);
      i18n.changeLanguage(newLang);

      if (urlLang) {
        const barePath = stripLangPrefix(location.pathname);
        const nextPath = barePath === '/' ? `/${newLang}` : `/${newLang}${barePath}`;
        navigate(`${nextPath}${location.search}${location.hash}`);
      }
    },
    [i18n, location.hash, location.pathname, location.search, navigate, urlLang]
  );

  return {
    currentLang,
    urlLang,
    barePath: stripLangPrefix(location.pathname),
    buildPath,
    switchLanguage
  };
};
