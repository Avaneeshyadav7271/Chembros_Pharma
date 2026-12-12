import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedValue, resolveAssetUrl } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';

const ServicesPage = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang, buildPath } = useLocalizedPath();
  const location = useLocation();

  const services = (content?.services || []).filter((s) => s.isActive !== false);

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash, services.length]);

  return (
    <>
      <SeoHead title={t('pages.services.bannerTitle')} description={t('pages.services.bannerSubtitle')} />

      <section className="bg-[#1F2430] py-12 text-white">
        <div className="container-corporate">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{t('pages.services.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#D0D5DD]">{t('pages.services.bannerSubtitle')}</p>
        </div>
      </section>

      <section className="divide-y divide-[#E4E7EC] bg-white">
        {services.map((srv, idx) => {
          const trans = srv.translations?.[currentLang] || srv.translations?.en || {};
          const title = getLocalizedValue(srv.translations, currentLang, 'title');
          const shortDesc = getLocalizedValue(srv.translations, currentLang, 'shortDescription');
          const fullDesc = getLocalizedValue(srv.translations, currentLang, 'fullDescription');
          const note = trans.note || '';
          const deliverables = trans.deliverables || [];
          const approachTitle = trans.approachTitle || t('pages.services.approachTitle');
          const approachPoints = trans.approachPoints || [];
          const applications = trans.applications || [];
          const applicationsTitle = trans.applicationsTitle || t('pages.services.applicationsTitle');
          const conjugationHandles = trans.conjugationHandles || '';
          const ctaLabel = trans.ctaLabel || t('pages.services.discussService');
          const imageUrl = resolveAssetUrl(srv.image?.url || '');
          const isEven = idx % 2 === 1;
          const isDyeDivision = srv.slug === 'fluorescent-dyes-specialty-fluorophores';

          return (
            <div
              key={srv.id || srv.slug}
              id={srv.slug || srv.id}
              className={isEven ? 'bg-[#F4F5F7] py-14' : 'bg-white py-14'}
            >
              <div className="container-corporate space-y-8">
                <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
                  <div className={`min-w-0 space-y-4 lg:col-span-7 ${isEven ? 'lg:order-2' : ''}`}>
                    <h2 className="section-heading-bar font-display text-2xl font-bold text-[#1F2430]">{title}</h2>
                    <p
                      className={`text-sm font-medium sm:text-base ${
                        isDyeDivision ? 'text-[#E2477A]' : 'text-[#D7262E]'
                      }`}
                    >
                      {shortDesc}
                    </p>
                    <p className="text-sm leading-relaxed text-[#1F2430] sm:text-[15px]">{fullDesc}</p>

                    {note && (
                      <div className="flex items-start gap-2.5 rounded border border-[#E4E7EC] bg-[#F4F5F7] p-3.5 text-xs leading-relaxed text-[#5B6270]">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D7262E]" />
                        <p>{note}</p>
                      </div>
                    )}

                    {deliverables.length > 0 && (
                      <div className="pt-2">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-[#1F2430]">
                          {t('pages.services.deliverablesTitle')}
                        </h3>
                        <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                          {deliverables.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-sm text-[#1F2430]">
                              <CheckCircle2
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                  isDyeDivision ? 'text-[#E2477A]' : 'text-[#D7262E]'
                                }`}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {applications.length > 0 && (
                      <div className="pt-2">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-[#1F2430]">
                          {applicationsTitle}
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {applications.map((app) => (
                            <span
                              key={app}
                              className="rounded border border-[#E4E7EC] bg-white px-2.5 py-1 text-xs font-medium text-[#1F2430]"
                            >
                              {app}
                            </span>
                          ))}
                        </div>
                        {conjugationHandles && (
                          <p className="mt-2 text-xs text-[#5B6270]">{conjugationHandles}</p>
                        )}
                      </div>
                    )}

                    <div className="pt-3">
                      <Link
                        to={`${buildPath('/request-quote')}?service=${encodeURIComponent(title)}`}
                        className="btn-primary w-full sm:w-auto"
                      >
                        <span>{ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>

                  <div className={`min-w-0 lg:col-span-5 ${isEven ? 'lg:order-1' : ''}`}>
                    {imageUrl && (
                      <div className="flex h-64 items-center justify-center overflow-hidden rounded border border-[#E4E7EC] bg-white p-6 shadow-subtle sm:h-72 lg:h-80">
                        <img
                          src={imageUrl}
                          alt={title}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {approachPoints.length > 0 && (
                  <div className="border-t border-[#E4E7EC] pt-6">
                    <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#5B6270]">
                      {approachTitle}
                    </h3>
                    <div className="grid gap-4 md:grid-cols-3">
                      {approachPoints.map((pt) => (
                        <div key={pt.title} className="rounded border border-[#E4E7EC] bg-white p-4">
                          <h4 className="font-display text-sm font-semibold text-[#1F2430]">{pt.title}</h4>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#5B6270]">{pt.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <CtaBanner />
    </>
  );
};

export default ServicesPage;
