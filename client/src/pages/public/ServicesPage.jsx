import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedValue, resolveAssetUrl } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';

const ServicesPage = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang, buildPath } = useLocalizedPath();

  const services = (content?.services || []).filter((s) => s.isActive !== false);

  return (
    <>
      <SeoHead title={t('pages.services.bannerTitle')} description={t('pages.services.bannerSubtitle')} />

      <section className="bg-[#183153] py-12 text-white">
        <div className="container-corporate">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{t('pages.services.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">{t('pages.services.bannerSubtitle')}</p>
        </div>
      </section>

      <section className="divide-y divide-[#E3E8ED] bg-white">
        {services.map((srv, idx) => {
          const title = getLocalizedValue(srv.translations, currentLang, 'title');
          const shortDesc = getLocalizedValue(srv.translations, currentLang, 'shortDescription');
          const fullDesc = getLocalizedValue(srv.translations, currentLang, 'fullDescription');
          const deliverables = srv.translations?.[currentLang]?.deliverables || srv.translations?.en?.deliverables || [];
          const imageUrl = resolveAssetUrl(srv.image?.url || '');
          const isEven = idx % 2 === 1;

          return (
            <div
              key={srv.id || srv.slug}
              id={srv.slug || srv.id}
              className={isEven ? 'bg-[#F5F7F9] py-14' : 'bg-white py-14'}
            >
              <div className="container-corporate grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
                <div className={`min-w-0 space-y-4 lg:col-span-7 ${isEven ? 'lg:order-2' : ''}`}>
                  <h2 className="section-heading-bar text-2xl font-bold text-[#183153]">{title}</h2>
                  <p className="text-sm font-medium text-[#315B85] sm:text-base">{shortDesc}</p>
                  <p className="text-sm leading-relaxed text-[#303B46] sm:text-[15px]">{fullDesc}</p>

                  {deliverables.length > 0 && (
                    <div className="pt-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-[#183153]">
                        {t('pages.services.deliverablesTitle')}
                      </h3>
                      <ul className="mt-2.5 space-y-2">
                        {deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-sm text-[#303B46]">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4D8985]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-3">
                    <Link
                      to={`${buildPath('/request-quote')}?service=${encodeURIComponent(title)}`}
                      className="btn-primary w-full sm:w-auto"
                    >
                      <span>{t('pages.services.discussService')}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div className={`min-w-0 lg:col-span-5 ${isEven ? 'lg:order-1' : ''}`}>
                  {imageUrl && (
                    <div className="overflow-hidden rounded border border-[#E3E8ED] bg-white p-2 shadow-subtle">
                      <img
                        src={imageUrl}
                        alt={title}
                        loading="lazy"
                        className="h-56 w-full rounded object-cover sm:h-72 lg:h-80"
                      />
                    </div>
                  )}
                </div>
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
