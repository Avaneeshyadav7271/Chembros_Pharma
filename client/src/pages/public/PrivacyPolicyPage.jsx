import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedText } from '../../utils/formatters.js';
import { LEGAL_FALLBACKS } from '../../data/legalFallbacks.js';
import SeoHead from '../../components/common/SeoHead.jsx';

const PrivacyPolicyPage = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang } = useLocalizedPath();

  const body = getLocalizedText(
    content?.legal?.privacyPolicy,
    currentLang,
    getLocalizedText(LEGAL_FALLBACKS.privacyPolicy, currentLang)
  );

  return (
    <>
      <SeoHead title={t('pages.privacy.bannerTitle')} description={t('pages.privacy.bannerSubtitle')} />

      <section className="bg-[#1F2430] py-12 text-white">
        <div className="container-corporate">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{t('pages.privacy.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#D0D5DD]">{t('pages.privacy.bannerSubtitle')}</p>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-corporate max-w-4xl">
          <div className="card-corporate p-6 sm:p-8">
            <h2 className="section-heading-bar font-display text-xl font-bold text-[#1F2430]">
              {t('pages.privacy.bannerTitle')}
            </h2>
            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#1F2430] sm:text-base">{body}</p>
          </div>
        </div>
      </section>
    </>
  );
};

export default PrivacyPolicyPage;
