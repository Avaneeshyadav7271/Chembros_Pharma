import React from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, ClipboardCheck, FlaskConical } from 'lucide-react';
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
  const techniques = qaTrans.techniques || [];
  const dataPackage = qaTrans.dataPackage || [];

  return (
    <>
      <SeoHead title={t('pages.quality.bannerTitle')} description={t('pages.quality.bannerSubtitle')} />

      <section className="bg-[#1F2430] py-12 text-white">
        <div className="container-corporate">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{t('pages.quality.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#D0D5DD]">{t('pages.quality.bannerSubtitle')}</p>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-corporate space-y-10">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="section-heading-bar font-display text-2xl font-bold text-[#1F2430]">
                {qaTrans.headline}
              </h2>
              <p className="text-sm leading-relaxed text-[#5B6270] sm:text-base">{qaTrans.description}</p>

              {techniques.length > 0 && (
                <div className="pt-2">
                  <h3 className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-wider text-[#1F2430]">
                    <FlaskConical className="h-4 w-4 text-[#D7262E]" />
                    <span>{qaTrans.techniquesTitle || t('pages.quality.techniquesTitle')}</span>
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {techniques.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-[#E4E7EC] bg-[#F4F5F7] px-3 py-1.5 text-xs font-semibold text-[#1F2430]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {dataPackage.length > 0 && (
                <div className="rounded border border-[#E4E7EC] bg-[#F4F5F7] p-4">
                  <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#1F2430]">
                    {qaTrans.dataPackageTitle || t('pages.quality.dataPackageTitle')}
                  </h3>
                  <ul className="mt-2.5 space-y-1.5">
                    {dataPackage.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-[#1F2430] sm:text-sm">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D7262E]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded border border-[#E4E7EC] bg-[#F4F5F7] p-2">
                <img
                  src={resolveAssetUrl(qa?.image?.url || '/images/lab/lab-workstation.jpg')}
                  alt={qaTrans.headline || 'Analytical documentation workstation'}
                  className="w-full rounded object-cover"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-[#E4E7EC] pt-10">
            <h2 className="section-heading-bar mb-6 font-display text-xl font-bold text-[#1F2430]">
              {t('pages.quality.capabilitiesTitle')}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(qaTrans.pillars || []).map((pillar) => (
                <div key={pillar.title} className="card-corporate p-5">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4 shrink-0 text-[#D7262E]" />
                    <h3 className="font-display text-sm font-semibold text-[#1F2430]">{pillar.title}</h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#5B6270] sm:text-sm">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
};

export default QualityPage;
