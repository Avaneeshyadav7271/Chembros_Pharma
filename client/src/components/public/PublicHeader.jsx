import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Globe, Mail, Menu, Search, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedText, getLocalizedValue, safeHref } from '../../utils/formatters.js';
import api from '../../services/api.js';
import BrandLogo from '../common/BrandLogo.jsx';

const PublicHeader = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { content, categories, enabledLanguages } = useSite();
  const { currentLang, barePath, buildPath, switchLanguage } = useLocalizedPath();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [quickResults, setQuickResults] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const searchRef = useRef(null);
  const langRef = useRef(null);

  const companyName = content?.companyInfo?.name || t('brand.name');
  const subtitle = getLocalizedText(content?.companyInfo?.tagline, currentLang, t('brand.subtitle'));
  const logoUrl = content?.companyInfo?.logo?.url || '';
  const salesEmail =
    content?.companyInfo?.salesEmail || content?.companyInfo?.email || 'enquiries@chembrospharma.com';
  const banner = content?.banner;
  const services = (content?.services || []).filter((s) => s.isActive !== false);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setServicesOpen(false);
    setProductsOpen(false);
  }, [barePath, currentLang]);

  useEffect(() => {
    const query = searchTerm.trim();
    if (query.length < 2) {
      setQuickResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/products', { params: { search: query, limit: 5 } });
        setQuickResults(data.products || []);
      } catch {
        setQuickResults([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    const q = searchTerm.trim();
    navigate(q ? `${buildPath('/products')}?search=${encodeURIComponent(q)}` : buildPath('/products'));
  };

  const isActive = (target) => {
    if (target === '/') return barePath === '/';
    return barePath === target || barePath.startsWith(`${target}/`);
  };

  const languageLabels = {
    en: 'English',
    fr: 'Français',
    zh: '中文'
  };

  return (
    <header className="w-full border-b border-[#E4E7EC] bg-white">
      {banner?.isActive && getLocalizedValue(banner.translations, currentLang, 'text') && (
        <div className="bg-[#D7262E] px-4 py-2 text-center text-xs font-medium text-white">
          <span>{getLocalizedValue(banner.translations, currentLang, 'text')}</span>
          {getLocalizedValue(banner.translations, currentLang, 'ctaLabel') && (
            <Link
              to={buildPath(safeHref(banner.link, { allowRelative: true, fallback: '/products' }))}
              className="ml-2 underline underline-offset-2 hover:text-[#F4F5F7]"
            >
              {getLocalizedValue(banner.translations, currentLang, 'ctaLabel')}
            </Link>
          )}
        </div>
      )}

      {/* Top Utility Header */}
      <div className="container-corporate py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <Link to={buildPath('/')} className="min-w-0 shrink-0 focus:outline-none">
            <BrandLogo
              companyName={companyName}
              subtitle={subtitle}
              logoUrl={logoUrl}
              variant="dark"
              subtitleBreakpoint="xl"
            />
          </Link>

          {/* Search Bar (Desktop) */}
          <div ref={searchRef} className="relative hidden min-w-0 flex-1 max-w-md lg:block">
            <form onSubmit={handleSearchSubmit} className="flex items-center">
              <input
                type="text"
                value={searchTerm}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder={t('nav.searchPlaceholder')}
                className="w-full rounded-l border border-r-0 border-[#E4E7EC] bg-[#F4F5F7] px-3.5 py-2 text-sm text-[#1F2430] placeholder-[#5B6270] focus:border-[#D7262E] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                aria-label={t('nav.searchButton')}
                className="inline-flex shrink-0 items-center justify-center rounded-r border border-[#D7262E] bg-[#D7262E] px-3.5 py-2 text-white transition-colors hover:bg-[#B81E25]"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
            {showSuggestions && quickResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-1 rounded border border-[#E4E7EC] bg-white shadow-card">
                {quickResults.map((item) => (
                  <Link
                    key={item._id}
                    to={buildPath(`/products/${item.slug}`)}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center justify-between border-b border-[#E4E7EC] px-3.5 py-2.5 text-xs last:border-b-0 hover:bg-[#F4F5F7]"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate font-semibold text-[#1F2430]">
                        {getLocalizedValue(item.translations, currentLang, 'name')}
                      </p>
                      <p className="text-[11px] text-[#5B6270]">
                        {item.sku} {item.casNumber ? `• CAS ${item.casNumber}` : ''}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Language Selector + Quote Button */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div ref={langRef} className="relative">
              <button
                type="button"
                onClick={() => setLangOpen((prev) => !prev)}
                aria-label={t('nav.language')}
                aria-expanded={langOpen}
                className="inline-flex min-h-[38px] items-center gap-1 sm:gap-1.5 rounded border border-[#E4E7EC] bg-white px-2.5 sm:px-3 py-2 text-xs font-medium text-[#1F2430] transition-colors hover:border-[#D7262E] hover:text-[#D7262E]"
              >
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#D7262E]" />
                <span className="uppercase sm:hidden">{currentLang}</span>
                <span className="hidden sm:inline">{languageLabels[currentLang] || 'English'}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#5B6270]" />
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full z-50 mt-1 min-w-[136px] max-w-[calc(100vw-1.5rem)] rounded border border-[#E4E7EC] bg-white py-1 shadow-card">
                  {enabledLanguages.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        switchLanguage(code);
                        setLangOpen(false);
                      }}
                      className={`flex min-h-[38px] w-full items-center justify-between px-3.5 py-2 text-left text-xs ${
                        code === currentLang
                          ? 'bg-[#F4F5F7] font-semibold text-[#D7262E]'
                          : 'text-[#1F2430] hover:bg-[#F4F5F7]'
                      }`}
                    >
                      <span>{languageLabels[code] || code.toUpperCase()}</span>
                      <span className="text-[10px] uppercase text-[#5B6270]">{code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link to={buildPath('/request-quote')} className="btn-primary hidden min-h-[38px] whitespace-nowrap sm:inline-flex">
              {t('nav.requestQuote')}
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={t('nav.menu')}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded border border-[#E4E7EC] text-[#1F2430] transition-colors hover:border-[#D7262E] hover:text-[#D7262E] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Primary Charcoal Navigation Bar (Desktop) */}
      <nav className="hidden bg-[#1F2430] text-white lg:block" aria-label="Main navigation">
        <div className="container-corporate flex items-center justify-between gap-4">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            <li>
              <Link
                to={buildPath('/')}
                className={`block whitespace-nowrap px-2.5 xl:px-3.5 py-3 text-[12.5px] xl:text-[13px] font-medium transition-colors ${
                  isActive('/') ? 'border-b-2 border-[#D7262E] text-white' : 'text-[#E2E5EB] hover:text-[#FF6B70]'
                }`}
              >
                {t('nav.home')}
              </Link>
            </li>
            <li>
              <Link
                to={buildPath('/about')}
                className={`block whitespace-nowrap px-2.5 xl:px-3.5 py-3 text-[12.5px] xl:text-[13px] font-medium transition-colors ${
                  isActive('/about') ? 'border-b-2 border-[#D7262E] text-white' : 'text-[#E2E5EB] hover:text-[#FF6B70]'
                }`}
              >
                {t('nav.about')}
              </Link>
            </li>

            {/* Services Dropdown */}
            <li
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <Link
                to={buildPath('/services')}
                className={`flex items-center gap-1 whitespace-nowrap px-2.5 xl:px-3.5 py-3 text-[12.5px] xl:text-[13px] font-medium transition-colors ${
                  isActive('/services') ? 'border-b-2 border-[#D7262E] text-white' : 'text-[#E2E5EB] hover:text-[#FF6B70]'
                }`}
              >
                <span>{t('nav.services')}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              </Link>
              {servicesOpen && services.length > 0 && (
                <div className="absolute left-0 top-full z-40 w-80 border border-[#E4E7EC] bg-white py-1.5 text-[#1F2430] shadow-card">
                  {services.map((srv) => (
                    <Link
                      key={srv.id || srv.slug}
                      to={`${buildPath('/services')}#${srv.slug || srv.id}`}
                      className="block px-4 py-2 text-xs font-medium hover:bg-[#F4F5F7] hover:text-[#D7262E]"
                    >
                      {getLocalizedValue(srv.translations, currentLang, 'title')}
                    </Link>
                  ))}
                </div>
              )}
            </li>

            {/* Products Dropdown */}
            <li
              className="relative"
              onMouseEnter={() => setProductsOpen(true)}
              onMouseLeave={() => setProductsOpen(false)}
            >
              <Link
                to={buildPath('/products')}
                className={`flex items-center gap-1 whitespace-nowrap px-2.5 xl:px-3.5 py-3 text-[12.5px] xl:text-[13px] font-medium transition-colors ${
                  isActive('/products') ? 'border-b-2 border-[#D7262E] text-white' : 'text-[#E2E5EB] hover:text-[#FF6B70]'
                }`}
              >
                <span>{t('nav.products')}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              </Link>
              {productsOpen && (
                <div className="absolute left-0 top-full z-40 w-72 border border-[#E4E7EC] bg-white py-1.5 text-[#1F2430] shadow-card">
                  <Link
                    to={buildPath('/products')}
                    className="block border-b border-[#E4E7EC] px-4 py-2 text-xs font-semibold text-[#1F2430] hover:bg-[#F4F5F7] hover:text-[#D7262E]"
                  >
                    {t('nav.allProducts')}
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`${buildPath('/products')}?category=${cat.slug}`}
                      className="flex items-center justify-between px-4 py-2 text-xs font-medium hover:bg-[#F4F5F7] hover:text-[#D7262E]"
                    >
                      <span className="truncate pr-2">{getLocalizedValue(cat.translations, currentLang, 'name')}</span>
                      {typeof cat.productCount === 'number' && (
                        <span className="text-[11px] text-[#5B6270]">{cat.productCount}</span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </li>

            <li>
              <Link
                to={buildPath('/research-development')}
                className={`block whitespace-nowrap px-2.5 xl:px-3.5 py-3 text-[12.5px] xl:text-[13px] font-medium transition-colors ${
                  isActive('/research-development')
                    ? 'border-b-2 border-[#D7262E] text-white'
                    : 'text-[#E2E5EB] hover:text-[#FF6B70]'
                }`}
              >
                {t('nav.rd')}
              </Link>
            </li>
            <li>
              <Link
                to={buildPath('/quality')}
                className={`block whitespace-nowrap px-2.5 xl:px-3.5 py-3 text-[12.5px] xl:text-[13px] font-medium transition-colors ${
                  isActive('/quality') ? 'border-b-2 border-[#D7262E] text-white' : 'text-[#E2E5EB] hover:text-[#FF6B70]'
                }`}
              >
                {t('nav.quality')}
              </Link>
            </li>
            <li>
              <Link
                to={buildPath('/contact')}
                className={`block whitespace-nowrap px-2.5 xl:px-3.5 py-3 text-[12.5px] xl:text-[13px] font-medium transition-colors ${
                  isActive('/contact') ? 'border-b-2 border-[#D7262E] text-white' : 'text-[#E2E5EB] hover:text-[#FF6B70]'
                }`}
              >
                {t('nav.contact')}
              </Link>
            </li>
          </ul>

          <a
            href={`mailto:${salesEmail}`}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-[#E2E5EB] transition-colors hover:text-[#FF6B70]"
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#FF6B70]" />
            <span>{salesEmail}</span>
          </a>
        </div>
      </nav>

      {/* Mobile Collapsible Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E4E7EC] bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-4 flex items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('nav.searchPlaceholder')}
              className="min-h-[42px] min-w-0 flex-1 rounded-l border border-r-0 border-[#E4E7EC] bg-[#F4F5F7] px-3 py-2 text-sm text-[#1F2430] focus:border-[#D7262E] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label={t('nav.searchButton')}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-r border border-[#D7262E] bg-[#D7262E] px-4 py-2 text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <ul className="space-y-1 text-sm font-medium text-[#1F2430]">
            {[
              { path: '/', label: t('nav.home') },
              { path: '/about', label: t('nav.about') },
              { path: '/services', label: t('nav.services') },
              { path: '/products', label: t('nav.products') },
              { path: '/research-development', label: t('nav.rd') },
              { path: '/quality', label: t('nav.quality') },
              { path: '/contact', label: t('nav.contact') }
            ].map((item) => (
              <li key={item.path}>
                <Link
                  to={buildPath(item.path)}
                  className={`flex min-h-[44px] items-center rounded px-3 py-2 transition-colors ${
                    isActive(item.path)
                      ? 'bg-[#F4F5F7] font-semibold text-[#D7262E]'
                      : 'hover:bg-[#F4F5F7]'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-3 border-t border-[#E4E7EC] pt-3">
            <a
              href={`mailto:${salesEmail}`}
              className="flex min-h-[40px] items-center gap-2 px-1 text-xs font-medium text-[#1F2430]"
            >
              <Mail className="h-4 w-4 shrink-0 text-[#D7262E]" />
              <span className="truncate">{salesEmail}</span>
            </a>
            <Link to={buildPath('/request-quote')} className="btn-primary min-h-[44px] w-full justify-center">
              {t('nav.requestQuote')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default PublicHeader;
