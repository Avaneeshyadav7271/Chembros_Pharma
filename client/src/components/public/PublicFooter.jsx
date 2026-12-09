import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Globe, Linkedin, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedText, getLocalizedValue } from '../../utils/formatters.js';
import BrandLogo from '../common/BrandLogo.jsx';

const FooterHeading = ({ children }) => (
  <h4 className="relative border-b border-white/15 pb-2.5 text-sm font-semibold uppercase tracking-wider text-[#FFFFFF]">
    <span>{children}</span>
    <span className="absolute bottom-[-1px] left-0 h-[2px] w-10 bg-[#25A69A]" aria-hidden="true" />
  </h4>
);

const PublicFooter = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang, buildPath } = useLocalizedPath();

  const company = content?.companyInfo || {};
  const companyName = company.name || t('brand.name');
  const address = getLocalizedText(
    company.address,
    currentLang,
    'Plot No. 91/4, Jeevana Nagar, Wazirpur Road, Nehar Par, Old Faridabad'
  );
  const phone = company.phone || '+91 99716 29176';
  const email = company.email || 'chembrospharma@gmail.com';
  const salesEmail = company.salesEmail || '';
  const linkedin = company.socialLinks?.linkedin || 'https://www.linkedin.com';
  const twitter = company.socialLinks?.twitter || '';
  const website = company.socialLinks?.website || '';

  const footerDesc = getLocalizedValue(
    content?.footer?.translations,
    currentLang,
    'description',
    `${companyName} delivers custom chemical synthesis, impurity reference standards, and analytical chemistry support for pharmaceutical and biotechnology research.`
  );
  const copyright = getLocalizedValue(
    content?.footer?.translations,
    currentLang,
    'copyright',
    `© ${new Date().getFullYear()} ${companyName}. All rights reserved. For research and laboratory use only.`
  );

  const quickLinks = [
    { path: '/', label: t('nav.home') },
    { path: '/about', label: t('nav.about') },
    { path: '/services', label: t('nav.services') },
    { path: '/products', label: t('nav.products') },
    { path: '/request-quote', label: t('nav.requestQuote') }
  ];

  const importantPages = [
    { path: '/research-development', label: t('nav.rd') },
    { path: '/quality', label: t('nav.quality') },
    { path: '/contact', label: t('nav.contact') },
    { path: '/privacy-policy', label: t('footer.privacyPolicy') },
    { path: '/terms', label: t('footer.terms') }
  ];

  const cleanTel = phone.replace(/[^+\d]/g, '');

  return (
    <footer className="bg-[#142B3B] text-[#D5DEE5]">
      {/* Main Footer Grid */}
      <div className="container-corporate py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand, Description & Social Links */}
          <div className="min-w-0 lg:col-span-3 xl:col-span-4">
            <Link to={buildPath('/')} className="inline-block focus:outline-none">
              <BrandLogo companyName={companyName} logoUrl={company.logo?.url} variant="light" size="lg" />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D5DEE5]">{footerDesc}</p>

            <div className="mt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#FFFFFF]">
                {t('footer.socialTitle', { defaultValue: 'Connect With Us' })}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {linkedin && (
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t('footer.linkedin')}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded border border-white/10 bg-[#1D3B4D] px-3 py-1.5 text-xs font-medium text-[#E5EDF2] transition-colors hover:border-[#25A69A] hover:text-[#25A69A]"
                  >
                    <Linkedin className="h-4 w-4 shrink-0 text-[#25A69A]" />
                    <span>{t('footer.linkedin')}</span>
                  </a>
                )}
                {twitter && (
                  <a
                    href={twitter}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="X / Twitter"
                    className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-white/10 bg-[#1D3B4D] text-[#E5EDF2] transition-colors hover:border-[#25A69A] hover:text-[#25A69A]"
                  >
                    <Twitter className="h-4 w-4" />
                  </a>
                )}
                {website && (
                  <a
                    href={website}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Website"
                    className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-white/10 bg-[#1D3B4D] text-[#E5EDF2] transition-colors hover:border-[#25A69A] hover:text-[#25A69A]"
                  >
                    <Globe className="h-4 w-4" />
                  </a>
                )}
                <a
                  href={`mailto:${email}`}
                  aria-label={email}
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-white/10 bg-[#1D3B4D] text-[#E5EDF2] transition-colors hover:border-[#25A69A] hover:text-[#25A69A]"
                >
                  <Mail className="h-4 w-4" />
                </a>
                <a
                  href={`tel:${cleanTel}`}
                  aria-label={phone}
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-white/10 bg-[#1D3B4D] text-[#E5EDF2] transition-colors hover:border-[#25A69A] hover:text-[#25A69A]"
                >
                  <Phone className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="min-w-0 lg:col-span-2">
            <FooterHeading>{t('footer.quickLinks')}</FooterHeading>
            <ul className="mt-4 space-y-1.5 text-sm">
              {quickLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={buildPath(item.path)}
                    className="inline-flex min-h-[34px] items-center text-[#E5EDF2] transition-colors hover:text-[#25A69A]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Important Pages */}
          <div className="min-w-0 lg:col-span-3">
            <FooterHeading>{t('footer.importantPages', { defaultValue: 'Important Pages' })}</FooterHeading>
            <ul className="mt-4 space-y-1.5 text-sm">
              {importantPages.map((item) => (
                <li key={item.path}>
                  <Link
                    to={buildPath(item.path)}
                    className="inline-flex min-h-[34px] items-center text-[#E5EDF2] transition-colors hover:text-[#25A69A]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="min-w-0 lg:col-span-4 xl:col-span-3">
            <FooterHeading>{t('footer.contactTitle')}</FooterHeading>
            <div className="mt-4 space-y-3.5 rounded-md border border-white/10 bg-[#1D3B4D] p-3.5 sm:p-4">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#25A69A]" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF]">
                    {t('pages.contact.addressLabel')}
                  </p>
                  <p className="mt-0.5 break-words text-sm leading-relaxed text-[#D5DEE5]">{address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-white/10 pt-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#25A69A]" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF]">
                    {t('pages.contact.phoneLabel')}
                  </p>
                  <a
                    href={`tel:${cleanTel}`}
                    className="mt-0.5 inline-flex min-h-[32px] items-center text-sm text-[#E5EDF2] transition-colors hover:text-[#25A69A]"
                  >
                    {phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-white/10 pt-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#25A69A]" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF]">
                    {t('pages.contact.emailLabel')}
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="mt-0.5 inline-flex min-h-[32px] items-center text-sm text-[#E5EDF2] transition-colors [overflow-wrap:anywhere] hover:text-[#25A69A]"
                  >
                    {email}
                  </a>
                  {salesEmail && salesEmail.toLowerCase() !== email.toLowerCase() && (
                    <a
                      href={`mailto:${salesEmail}`}
                      className="mt-0.5 block text-xs text-[#D5DEE5] transition-colors [overflow-wrap:anywhere] hover:text-[#25A69A]"
                    >
                      {salesEmail}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Secondary Bar */}
      <div className="border-t border-white/10 bg-[#1D3B4D]">
        <div className="container-corporate flex flex-col items-center justify-between gap-3 py-4 text-center text-xs text-[#D5DEE5] sm:flex-row sm:text-left">
          <p>{copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <Link
              to={buildPath('/privacy-policy')}
              className="inline-flex min-h-[32px] items-center text-[#E5EDF2] transition-colors hover:text-[#25A69A]"
            >
              {t('footer.privacyPolicy')}
            </Link>
            <Link
              to={buildPath('/terms')}
              className="inline-flex min-h-[32px] items-center text-[#E5EDF2] transition-colors hover:text-[#25A69A]"
            >
              {t('footer.terms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
