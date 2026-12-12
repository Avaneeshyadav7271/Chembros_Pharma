import React from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Microscope } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { resolveAssetUrl } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';

const ResearchDevelopmentPage = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang } = useLocalizedPath();

  const rd = content?.researchDevelopment;
  const rdTrans = rd?.translations?.[currentLang] || rd?.translations?.en || {};
  const processData =
    content?.workingProcess?.translations?.[currentLang] || content?.workingProcess?.translations?.en || {};

  return (
    <>
      <SeoHead title={t('pages.rd.bannerTitle')} description={t('pages.rd.bannerSubtitle')} />

      <section className="bg-[#1F2430] py-12 text-white">
        <div className="container-corporate">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{t('pages.rd.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#D0D5DD]">{t('pages.rd.bannerSubtitle')}</p>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-corporate grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h2 className="section-heading-bar font-display text-2xl font-bold text-[#1F2430]">
              {rdTrans.headline}
            </h2>
            <p className="text-sm leading-relaxed text-[#5B6270] sm:text-base">{rdTrans.description}</p>

            <div className="pt-3">
              <h3 className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wide text-[#1F2430]">
                <Microscope className="h-4 w-4 text-[#D7262E]" />
                <span>{rdTrans.equipmentTitle || t('pages.rd.equipmentTitle')}</span>
              </h3>
              <ul className="mt-3 space-y-2.5">
                {(rdTrans.equipmentList || []).map((eq) => (
                  <li key={eq} className="flex items-start gap-2.5 text-sm text-[#1F2430]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D7262E]" />
                    <span>{eq}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="overflow-hidden rounded border border-[#E4E7EC] bg-[#F4F5F7] p-1.5 sm:col-span-2">
              <img
                src={resolveAssetUrl(rd?.image?.url || '/images/lab/lab-fume-hood.jpg')}
                alt={rdTrans.headline || 'Synthesis laboratory fume hood'}
                className="h-64 w-full rounded object-cover sm:h-72"
              />
            </div>
            <div className="overflow-hidden rounded border border-[#E4E7EC] bg-[#F4F5F7] p-1.5">
              <img
                src={resolveAssetUrl(rd?.secondaryImage?.url || '/images/lab/lab-rotovap.jpg')}
                alt={rdTrans.equipmentTitle || 'Rotary evaporation equipment'}
                className="h-52 w-full rounded object-cover"
              />
            </div>
            <div className="overflow-hidden rounded border border-[#E4E7EC] bg-[#F4F5F7] p-1.5">
              <img
                src="/images/lab/lab-workstation.jpg"
                alt="Chemistry workstation"
                className="h-52 w-full rounded object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E4E7EC] bg-[#F4F5F7] py-14">
        <div className="container-corporate">
          <h2 className="section-heading-bar mb-2 font-display text-2xl font-bold text-[#1F2430]">
            {processData.title || t('home.processTitle')}
          </h2>
          {processData.subtitle && <p className="mb-8 text-sm text-[#5B6270]">{processData.subtitle}</p>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {(processData.steps || []).map((step) => (
              <div key={step.stepNumber} className="card-corporate p-5">
                <span className="font-display text-2xl font-bold text-[#D7262E]">{step.stepNumber}</span>
                <h3 className="mt-2 font-display text-base font-semibold text-[#1F2430]">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5B6270] sm:text-sm">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
};

export default ResearchDevelopmentPage;
