import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Globe, Linkedin, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedText, getLocalizedValue, safeHref } from '../../utils/formatters.js';
import BrandLogo from '../common/BrandLogo.jsx';

const FooterHeading = ({ children }) => (
  <h4 className="relative border-b border-white/15 pb-2.5 font-display text-sm font-semibold uppercase tracking-wider text-[#FFFFFF]">
    <span>{children}</span>
    <span className="absolute bottom-[-1px] left-0 h-[2px] w-10 bg-[#D7262E]" aria-hidden="true" />
  </h4>
);

const PublicFooter = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang, buildPath } = useLocalizedPath();

  const company = content?.companyInfo || {};
  const companyName = company.name || t('brand.name');
  const address = getLocalizedText(company.address, currentLang, '').trim();
  const phone = String(company.phone || '').trim();
  const email = company.email || 'enquiries@chembrospharma.com';
  const salesEmail = company.salesEmail || '';
  const linkedin = safeHref(company.socialLinks?.linkedin, { allowRelative: false, fallback: '' });
  const twitter = safeHref(company.socialLinks?.twitter, { allowRelative: false, fallback: '' });
  const website = safeHref(company.socialLinks?.website, {
    allowRelative: false,
    fallback: 'https://www.chembrospharma.com'
  });

  const footerDesc = getLocalizedValue(
    content?.footer?.translations,
    currentLang,
    'description',
    'Precision Chemistry. Reliable Partnerships. Innovative Solutions. Custom synthesis, API intermediates, pharmaceutical impurities, fluorescent dyes and specialty chemicals.'
  );
  const copyright = getLocalizedValue(
    content?.footer?.translations,
    currentLang,
    'copyright',
    `© ${new Date().getFullYear()} ${companyName}. All rights reserved. Supplied for research, analytical and development use only.`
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
  const websiteDisplay = website.replace(/^https?:\/\//i, '').replace(/\/+$/, '');

  return (
    <footer className="bg-[#1F2430] text-[#D0D5DD]">
      {/* Main Footer Grid */}
      <div className="container-corporate py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand, Description & Verified Channels */}
          <div className="min-w-0 lg:col-span-3">
            <Link to={buildPath('/')} className="inline-block focus:outline-none">
              <BrandLogo companyName={companyName} logoUrl={company.logo?.url} variant="light" size="lg" />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D0D5DD]">{footerDesc}</p>

            <div className="mt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#FFFFFF]">
                {t('footer.socialTitle', { defaultValue: 'Connect With Us' })}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {website && (
                  <a
                    href={website}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Website"
                    className="inline-flex min-h-[38px] items-center gap-2 rounded border border-white/10 bg-[#272D3B] px-3 py-1.5 text-xs font-medium text-[#F4F5F7] transition-colors hover:border-[#FF6B70] hover:text-[#FF6B70]"
                  >
                    <Globe className="h-4 w-4 shrink-0 text-[#FF6B70]" />
                    <span>{websiteDisplay}</span>
                  </a>
                )}
                <a
                  href={`mailto:${email}`}
                  aria-label={email}
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-white/10 bg-[#272D3B] text-[#F4F5F7] transition-colors hover:border-[#FF6B70] hover:text-[#FF6B70]"
                >
                  <Mail className="h-4 w-4" />
                </a>
                {phone && cleanTel && (
                  <a
                    href={`tel:${cleanTel}`}
                    aria-label={phone}
                    className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-white/10 bg-[#272D3B] text-[#F4F5F7] transition-colors hover:border-[#FF6B70] hover:text-[#FF6B70]"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                )}
                {linkedin && (
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('footer.linkedin')}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded border border-white/10 bg-[#272D3B] px-3 py-1.5 text-xs font-medium text-[#F4F5F7] transition-colors hover:border-[#FF6B70] hover:text-[#FF6B70]"
                  >
                    <Linkedin className="h-4 w-4 shrink-0 text-[#FF6B70]" />
                    <span>{t('footer.linkedin')}</span>
                  </a>
                )}
                {twitter && (
                  <a
                    href={twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X / Twitter"
                    className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-white/10 bg-[#272D3B] text-[#F4F5F7] transition-colors hover:border-[#FF6B70] hover:text-[#FF6B70]"
                  >
                    <Twitter className="h-4 w-4" />
                  </a>
                )}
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
                    className="inline-flex min-h-[34px] items-center text-[#E2E5EB] transition-colors hover:text-[#FF6B70]"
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
                    className="inline-flex min-h-[34px] items-center text-[#E2E5EB] transition-colors hover:text-[#FF6B70]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="min-w-0 lg:col-span-4">
            <FooterHeading>{t('footer.contactTitle')}</FooterHeading>
            <div className="mt-4 space-y-3.5 rounded-md border border-white/10 bg-[#272D3B] p-3.5 sm:p-4">
              {website && (
                <div className="flex items-start gap-3">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B70]" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF]">
                      {t('pages.contact.websiteLabel', { defaultValue: 'Website' })}
                    </p>
                    <a
                      href={website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex min-h-[28px] items-center text-sm text-[#F4F5F7] transition-colors [overflow-wrap:anywhere] hover:text-[#FF6B70]"
                    >
                      {websiteDisplay}
                    </a>
                  </div>
                </div>
              )}

              <div className={`flex items-start gap-3 ${website ? 'border-t border-white/10 pt-3' : ''}`}>
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B70]" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF]">
                    {t('pages.contact.emailLabel')}
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="mt-0.5 inline-flex min-h-[28px] items-center text-[13px] text-[#F4F5F7] transition-colors break-words hover:text-[#FF6B70]"
                  >
                    {email}
                  </a>
                  {salesEmail && salesEmail.toLowerCase() !== email.toLowerCase() && (
                    <a
                      href={`mailto:${salesEmail}`}
                      className="mt-0.5 block text-xs text-[#D0D5DD] transition-colors [overflow-wrap:anywhere] hover:text-[#FF6B70]"
                    >
                      {salesEmail}
                    </a>
                  )}
                </div>
              </div>

              {phone && cleanTel && (
                <div className="flex items-start gap-3 border-t border-white/10 pt-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B70]" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF]">
                      {t('pages.contact.phoneLabel')}
                    </p>
                    <a
                      href={`tel:${cleanTel}`}
                      className="mt-0.5 inline-flex min-h-[28px] items-center text-sm text-[#F4F5F7] transition-colors hover:text-[#FF6B70]"
                    >
                      {phone}
                    </a>
                  </div>
                </div>
              )}

              {address && (
                <div className="flex items-start gap-3 border-t border-white/10 pt-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B70]" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF]">
                      {t('pages.contact.addressLabel')}
                    </p>
                    <p className="mt-0.5 break-words text-sm leading-relaxed text-[#D0D5DD]">{address}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Secondary Bar */}
      <div className="border-t border-white/10 bg-[#181C26]">
        <div className="container-corporate flex flex-col items-center justify-between gap-3 py-4 text-center text-xs text-[#D0D5DD] sm:flex-row sm:text-left">
          <p>{copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <Link
              to={buildPath('/privacy-policy')}
              className="inline-flex min-h-[32px] items-center text-[#E2E5EB] transition-colors hover:text-[#FF6B70]"
            >
              {t('footer.privacyPolicy')}
            </Link>
            <Link
              to={buildPath('/terms')}
              className="inline-flex min-h-[32px] items-center text-[#E2E5EB] transition-colors hover:text-[#FF6B70]"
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
