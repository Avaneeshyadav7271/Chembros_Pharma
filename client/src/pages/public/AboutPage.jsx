import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedValue, resolveAssetUrl } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';

const AboutPage = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang } = useLocalizedPath();

  const about = content?.about;
  const heading = getLocalizedValue(about?.translations, currentLang, 'heading');
  const intro = getLocalizedValue(about?.translations, currentLang, 'intro');
  const expertise = getLocalizedValue(about?.translations, currentLang, 'expertise');
  const capabilities = getLocalizedValue(about?.translations, currentLang, 'capabilities');
  const infrastructure = getLocalizedValue(about?.translations, currentLang, 'infrastructure');
  const commitment = getLocalizedValue(about?.translations, currentLang, 'commitment');
  const imgUrl = resolveAssetUrl(about?.image?.url || '/images/about-lab.jpg');

  return (
    <>
      <SeoHead title={t('pages.about.bannerTitle')} description={t('pages.about.bannerSubtitle')} />

      <section className="bg-[#183153] py-12 text-white">
        <div className="container-corporate">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{t('pages.about.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">{t('pages.about.bannerSubtitle')}</p>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-corporate grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded border border-[#E3E8ED] bg-[#F5F7F9] p-2">
              <img src={imgUrl} alt={heading} className="w-full rounded object-cover" />
            </div>
          </div>
          <div className="space-y-4 lg:col-span-7">
            <h2 className="section-heading-bar text-2xl font-bold text-[#183153]">{heading}</h2>
            <p className="text-sm leading-relaxed text-[#303B46] sm:text-base">{intro}</p>
            <p className="text-sm leading-relaxed text-[#303B46] sm:text-base">{expertise}</p>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E3E8ED] bg-[#F5F7F9] py-14">
        <div className="container-corporate grid gap-6 md:grid-cols-2">
          <div className="card-corporate p-6">
            <h3 className="text-lg font-semibold text-[#183153]">{t('pages.about.expertiseHeading')}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#687583]">{expertise}</p>
          </div>
          <div className="card-corporate p-6">
            <h3 className="text-lg font-semibold text-[#183153]">{t('pages.about.capabilitiesHeading')}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#687583]">{capabilities}</p>
          </div>
          <div className="card-corporate p-6">
            <h3 className="text-lg font-semibold text-[#183153]">{t('pages.about.infrastructureHeading')}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#687583]">{infrastructure}</p>
          </div>
          <div className="card-corporate p-6">
            <h3 className="text-lg font-semibold text-[#183153]">{t('pages.about.commitmentHeading')}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#687583]">{commitment}</p>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
};

export default AboutPage;
