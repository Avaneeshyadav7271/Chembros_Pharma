import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Atom,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Dna,
  FileCheck2,
  FlaskConical,
  Layers,
  MessageSquare,
  Microscope,
  ShieldCheck,
  Sprout,
  Users
} from 'lucide-react';
import api from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedValue, resolveAssetUrl } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';
import ProductCard from '../../components/public/ProductCard.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';

const SERVICE_ICONS = {
  FlaskConical,
  Atom,
  Microscope,
  Dna,
  Sprout,
  Layers
};

const WHY_ICONS = [ShieldCheck, Users, FlaskConical, MessageSquare, Clock, FileCheck2];

const HomePage = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang, buildPath } = useLocalizedPath();
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    let active = true;
    api
      .get('/products', { params: { limit: 4, sort: 'newest' } })
      .then(({ data }) => {
        if (active) setFeaturedProducts(data.products || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const hero = content?.hero;
  const heroHeadline = getLocalizedValue(hero?.translations, currentLang, 'headline', t('hero.headline'));
  const heroDesc = getLocalizedValue(hero?.translations, currentLang, 'description', t('hero.description'));
  const primaryCta = getLocalizedValue(hero?.translations, currentLang, 'primaryCta', t('hero.exploreServices'));
  const secondaryCta = getLocalizedValue(hero?.translations, currentLang, 'secondaryCta', t('hero.discussProject'));
  const heroImg = resolveAssetUrl(hero?.image?.url || '/images/hero-lab.jpg');

  const about = content?.about;
  const aboutImg = resolveAssetUrl(about?.image?.url || '/images/about-lab.jpg');
  const services = (content?.services || []).filter((s) => s.isActive !== false);
  const whyData = content?.whyChooseUs?.translations?.[currentLang] || content?.whyChooseUs?.translations?.en || {};
  const rdData = content?.researchDevelopment;
  const rdTrans = rdData?.translations?.[currentLang] || rdData?.translations?.en || {};
  const qaData = content?.qualityAssurance;
  const qaTrans = qaData?.translations?.[currentLang] || qaData?.translations?.en || {};
  const processData =
    content?.workingProcess?.translations?.[currentLang] || content?.workingProcess?.translations?.en || {};

  return (
    <>
      <SeoHead title={t('nav.home')} description={heroDesc} />

      {/* SECTION 2: HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#E3E8ED] bg-[#183153]">
        <img
          src={heroImg}
          alt={heroHeadline}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(24,49,83,0.92) 0%, rgba(24,49,83,0.80) 48%, rgba(24,49,83,0.38) 100%)'
          }}
        />
        <div className="container-corporate relative z-10 py-14 sm:py-20 lg:py-28">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold leading-tight text-white sm:text-4xl lg:text-[42px]">
              {heroHeadline}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-100 sm:text-lg">{heroDesc}</p>
            <div className="mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <Link to={buildPath('/services')} className="btn-primary min-h-[44px] w-full px-6 py-3 sm:w-auto">
                <span>{primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={buildPath('/request-quote')}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded border border-white/70 bg-white/10 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#183153] sm:w-auto"
              >
                {secondaryCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS PREVIEW */}
      {featuredProducts.length > 0 && (
        <section className="bg-white py-14">
          <div className="container-corporate">
            <div className="section-heading-bar flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#183153]">{t('home.featuredTitle')}</h2>
                <p className="mt-1 text-sm text-[#687583]">{t('home.featuredSubtitle')}</p>
              </div>
              <Link
                to={buildPath('/products')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#315B85] hover:text-[#183153]"
              >
                <span>{t('home.viewAllProducts')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: ABOUT COMPANY */}
      <section className="border-y border-[#E3E8ED] bg-[#F5F7F9] py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="text-2xl font-bold text-[#183153]">
              {getLocalizedValue(about?.translations, currentLang, 'sectionTitle', t('home.aboutTitle'))}
            </h2>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="text-xl font-bold text-[#183153] sm:text-2xl">
                {getLocalizedValue(about?.translations, currentLang, 'heading')}
              </h3>
              <p className="text-sm leading-relaxed text-[#303B46] sm:text-[15px]">
                {getLocalizedValue(about?.translations, currentLang, 'intro')}
              </p>
              <p className="text-sm leading-relaxed text-[#303B46] sm:text-[15px]">
                {getLocalizedValue(about?.translations, currentLang, 'expertise')}
              </p>
              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                <div className="rounded border border-[#E3E8ED] bg-white p-4">
                  <h4 className="text-sm font-semibold text-[#183153]">{t('pages.about.capabilitiesHeading')}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#687583]">
                    {getLocalizedValue(about?.translations, currentLang, 'capabilities')}
                  </p>
                </div>
                <div className="rounded border border-[#E3E8ED] bg-white p-4">
                  <h4 className="text-sm font-semibold text-[#183153]">{t('pages.about.infrastructureHeading')}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#687583]">
                    {getLocalizedValue(about?.translations, currentLang, 'infrastructure')}
                  </p>
                </div>
              </div>
              <p className="text-xs font-medium text-[#4D8985]">
                {getLocalizedValue(about?.translations, currentLang, 'commitment')}
              </p>
              <div className="pt-2">
                <Link to={buildPath('/about')} className="btn-outline">
                  <span>{t('home.readMore')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded border border-[#E3E8ED] bg-white p-2 shadow-subtle">
                <img
                  src={aboutImg}
                  alt={getLocalizedValue(about?.translations, currentLang, 'heading')}
                  loading="lazy"
                  className="h-full max-h-[380px] w-full rounded object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: OUR SERVICES */}
      <section className="bg-white py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="text-2xl font-bold text-[#183153]">{t('home.servicesTitle')}</h2>
            <p className="mt-1 text-sm text-[#687583]">{t('home.servicesSubtitle')}</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((srv) => {
              const Icon = SERVICE_ICONS[srv.icon] || FlaskConical;
              const title = getLocalizedValue(srv.translations, currentLang, 'title');
              const shortDesc = getLocalizedValue(srv.translations, currentLang, 'shortDescription');
              const imgUrl = resolveAssetUrl(srv.image?.url || '');

              return (
                <article key={srv.id || srv.slug} className="card-corporate flex flex-col overflow-hidden">
                  {imgUrl && (
                    <div className="h-48 w-full overflow-hidden border-b border-[#E3E8ED] bg-[#F5F7F9]">
                      <img
                        src={imgUrl}
                        alt={title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-[#F5F7F9] text-[#315B85]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="text-base font-semibold text-[#183153]">{title}</h3>
                    </div>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#687583]">{shortDesc}</p>
                    <div className="mt-4 pt-2">
                      <Link
                        to={`${buildPath('/services')}#${srv.slug || srv.id}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#315B85] hover:text-[#183153]"
                      >
                        <span>{t('home.learnMore')}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: WHY CHOOSE US */}
      <section className="border-y border-[#E3E8ED] bg-[#F5F7F9] py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="text-2xl font-bold text-[#183153]">{whyData.title || t('home.whyChooseTitle')}</h2>
            {whyData.subtitle && <p className="mt-1 text-sm text-[#687583]">{whyData.subtitle}</p>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(whyData.items || []).map((item, idx) => {
              const Icon = WHY_ICONS[idx % WHY_ICONS.length];
              return (
                <div key={item.title} className="card-corporate p-5">
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded border border-[#E3E8ED] bg-[#F5F7F9] text-[#4D8985]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-base font-semibold text-[#183153]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#687583]">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: RESEARCH AND DEVELOPMENT */}
      <section className="bg-white py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="text-2xl font-bold text-[#183153]">{rdTrans.title || t('home.rdTitle')}</h2>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <div className="overflow-hidden rounded border border-[#E3E8ED] bg-[#F5F7F9]">
                <img
                  src={resolveAssetUrl(rdData?.image?.url || '/images/rd-facility.jpg')}
                  alt={rdTrans.headline}
                  loading="lazy"
                  className="h-52 w-full object-cover sm:h-64 lg:h-72"
                />
              </div>
              <div className="overflow-hidden rounded border border-[#E3E8ED] bg-[#F5F7F9]">
                <img
                  src={resolveAssetUrl(rdData?.secondaryImage?.url || '/images/synthesis-lab.jpg')}
                  alt={rdTrans.equipmentTitle}
                  loading="lazy"
                  className="h-52 w-full object-cover sm:h-64 lg:h-72"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <h3 className="text-xl font-bold text-[#183153] sm:text-2xl">
                {rdTrans.headline || 'Driven by Science. Focused on Innovation.'}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#303B46] sm:text-[15px]">
                {rdTrans.description}
              </p>
              <h4 className="mt-5 text-sm font-semibold uppercase tracking-wide text-[#183153]">
                {rdTrans.equipmentTitle}
              </h4>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {(rdTrans.equipmentList || []).map((eq) => (
                  <li key={eq} className="flex items-start gap-2 text-xs text-[#303B46] sm:text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4D8985]" />
                    <span>{eq}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Link to={buildPath('/research-development')} className="btn-outline">
                  <span>{t('home.learnMore')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: QUALITY ASSURANCE */}
      <section className="border-y border-[#E3E8ED] bg-[#F5F7F9] py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="text-2xl font-bold text-[#183153]">{qaTrans.title || t('home.qualityTitle')}</h2>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h3 className="text-xl font-bold text-[#183153] sm:text-2xl">{qaTrans.headline}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#303B46] sm:text-[15px]">{qaTrans.description}</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {(qaTrans.pillars || []).map((pillar) => (
                  <div key={pillar.title} className="rounded border border-[#E3E8ED] bg-white p-4">
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className="h-4 w-4 text-[#4D8985]" />
                      <h4 className="text-sm font-semibold text-[#183153]">{pillar.title}</h4>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#687583]">{pillar.description}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <Link to={buildPath('/quality')} className="btn-outline">
                  <span>{t('home.learnMore')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded border border-[#E3E8ED] bg-white p-2 shadow-subtle">
                <img
                  src={resolveAssetUrl(qaData?.image?.url || '/images/quality-lab.jpg')}
                  alt={qaTrans.headline}
                  loading="lazy"
                  className="h-full max-h-[380px] w-full rounded object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: WORKING PROCESS */}
      <section className="bg-white py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="text-2xl font-bold text-[#183153]">{processData.title || t('home.processTitle')}</h2>
            {processData.subtitle && <p className="mt-1 text-sm text-[#687583]">{processData.subtitle}</p>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(processData.steps || []).map((step) => (
              <div key={step.stepNumber} className="card-corporate flex flex-col p-5">
                <span className="inline-block font-display text-2xl font-bold text-[#4D8985]">
                  {step.stepNumber}
                </span>
                <h3 className="mt-2 text-base font-semibold text-[#183153]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#687583]">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: CTA */}
      <CtaBanner />
    </>
  );
};

export default HomePage;
