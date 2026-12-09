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

      <section className="bg-[#183153] py-12 text-white">
        <div className="container-corporate">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{t('pages.rd.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">{t('pages.rd.bannerSubtitle')}</p>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-corporate grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h2 className="section-heading-bar text-2xl font-bold text-[#183153]">
              {rdTrans.headline || 'Driven by Science. Focused on Innovation.'}
            </h2>
            <p className="text-sm leading-relaxed text-[#303B46] sm:text-base">{rdTrans.description}</p>

            <div className="pt-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[#183153]">
                <Microscope className="h-4 w-4 text-[#4D8985]" />
                <span>{rdTrans.equipmentTitle || t('pages.rd.equipmentTitle')}</span>
              </h3>
              <ul className="mt-3 space-y-2.5">
                {(rdTrans.equipmentList || []).map((eq) => (
                  <li key={eq} className="flex items-start gap-2.5 text-sm text-[#303B46]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4D8985]" />
                    <span>{eq}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="overflow-hidden rounded border border-[#E3E8ED] bg-[#F5F7F9] p-1.5">
              <img
                src={resolveAssetUrl(rd?.image?.url || '/images/rd-facility.jpg')}
                alt={rdTrans.headline}
                className="h-72 w-full rounded object-cover"
              />
            </div>
            <div className="overflow-hidden rounded border border-[#E3E8ED] bg-[#F5F7F9] p-1.5">
              <img
                src={resolveAssetUrl(rd?.secondaryImage?.url || '/images/synthesis-lab.jpg')}
                alt={rdTrans.equipmentTitle}
                className="h-72 w-full rounded object-cover"
              />
            </div>
            <div className="overflow-hidden rounded border border-[#E3E8ED] bg-[#F5F7F9] p-1.5">
              <img
                src="/images/medchem-lab.jpg"
                alt="Analytical preparation bench"
                className="h-56 w-full rounded object-cover"
              />
            </div>
            <div className="overflow-hidden rounded border border-[#E3E8ED] bg-[#F5F7F9] p-1.5">
              <img
                src="/images/scaleup-lab.jpg"
                alt="Pilot scale glass reactors"
                className="h-56 w-full rounded object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E3E8ED] bg-[#F5F7F9] py-14">
        <div className="container-corporate">
          <h2 className="section-heading-bar mb-8 text-2xl font-bold text-[#183153]">
            {processData.title || t('home.processTitle')}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(processData.steps || []).map((step) => (
              <div key={step.stepNumber} className="card-corporate p-5">
                <span className="font-display text-2xl font-bold text-[#4D8985]">{step.stepNumber}</span>
                <h3 className="mt-2 text-base font-semibold text-[#183153]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#687583]">{step.description}</p>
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
