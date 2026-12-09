import React from 'react';
import { useTranslation } from 'react-i18next';
import { ClipboardCheck } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { resolveAssetUrl } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';

const QualityPage = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang } = useLocalizedPath();

  const qa = content?.qualityAssurance;
  const qaTrans = qa?.translations?.[currentLang] || qa?.translations?.en || {};

  return (
    <>
      <SeoHead title={t('pages.quality.bannerTitle')} description={t('pages.quality.bannerSubtitle')} />

      <section className="bg-[#183153] py-12 text-white">
        <div className="container-corporate">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{t('pages.quality.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">{t('pages.quality.bannerSubtitle')}</p>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-corporate grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="section-heading-bar text-2xl font-bold text-[#183153]">{qaTrans.headline}</h2>
            <p className="text-sm leading-relaxed text-[#303B46] sm:text-base">{qaTrans.description}</p>

            <div className="grid gap-4 pt-3 sm:grid-cols-2">
              {(qaTrans.pillars || []).map((pillar) => (
                <div key={pillar.title} className="card-corporate p-5">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4 text-[#4D8985]" />
                    <h3 className="text-sm font-semibold text-[#183153]">{pillar.title}</h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#687583] sm:text-sm">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded border border-[#E3E8ED] bg-[#F5F7F9] p-2">
              <img
                src={resolveAssetUrl(qa?.image?.url || '/images/quality-lab.jpg')}
                alt={qaTrans.headline}
                className="w-full rounded object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
};

export default QualityPage;
