import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Atom,
  Building2,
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
  Users
} from 'lucide-react';
import api from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedText, getLocalizedValue, resolveAssetUrl } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';
import ProductCard from '../../components/public/ProductCard.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';
import { DEMO_PRODUCTS } from '../../data/demoProducts.js';

const SERVICE_ICONS = {
  FlaskConical,
  Atom,
  Microscope,
  Dna,
  Layers
};

const WHY_ICONS = [ShieldCheck, Users, FlaskConical, MessageSquare, Clock, FileCheck2];

const HERO_STRUCTURES = [
  {
    name: 'Rivaroxaban',
    cas: '366789-02-8',
    slug: 'rivaroxaban',
    image: '/images/structures/rivaroxaban.png'
  },
  {
    name: 'Dasatinib',
    cas: '302962-49-8',
    slug: 'dasatinib',
    image: '/images/structures/dasatinib.png'
  },
  {
    name: 'Indocyanine green (ICG)',
    cas: '3599-32-4',
    slug: 'indocyanine-green-icg',
    image: '/images/structures/indocyanine-green-icg.png'
  },
  {
    name: 'Fluorescein',
    cas: '2321-07-5',
    slug: 'fluorescein',
    image: '/images/structures/fluorescein.png'
  }
];

const HomePage = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang, buildPath } = useLocalizedPath();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [productsError, setProductsError] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get('/products', { params: { limit: 4, sort: 'newest' } })
      .then(({ data }) => {
        if (!active) return;
        setProductsError(false);
        const list = data.products || [];
        const total = data.pagination?.total ?? list.length;
        setFeaturedProducts(total === 0 ? DEMO_PRODUCTS : list);
      })
      .catch(() => {
        if (active) {
          setProductsError(true);
          setFeaturedProducts([]);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const hero = content?.hero;
  const heroHeadline = getLocalizedValue(
    hero?.translations,
    currentLang,
    'headline',
    t('hero.headline')
  );
  const heroDesc = getLocalizedValue(hero?.translations, currentLang, 'description', t('hero.description'));
  const primaryCta = getLocalizedValue(hero?.translations, currentLang, 'primaryCta', t('hero.exploreServices'));
  const secondaryCta = getLocalizedValue(hero?.translations, currentLang, 'secondaryCta', t('hero.discussProject'));
  const heroStats =
    hero?.translations?.[currentLang]?.stats ||
    hero?.translations?.en?.stats ||
    [
      { value: '10+', label: t('home.stats.experience') },
      { value: '5', label: t('home.stats.divisions') },
      { value: '7', label: t('home.stats.team') }
    ];

  const tagline = getLocalizedText(content?.companyInfo?.tagline, currentLang, t('brand.subtitle'));

  const about = content?.about;
  const aboutTrans = about?.translations?.[currentLang] || about?.translations?.en || {};
  const aboutImg = resolveAssetUrl(about?.image?.url || '/images/lab/lab-rotovap.jpg');
  const services = (content?.services || []).filter((s) => s.isActive !== false);
  const whyData = content?.whyChooseUs?.translations?.[currentLang] || content?.whyChooseUs?.translations?.en || {};
  const rdData = content?.researchDevelopment;
  const rdTrans = rdData?.translations?.[currentLang] || rdData?.translations?.en || {};
  const qaData = content?.qualityAssurance;
  const qaTrans = qaData?.translations?.[currentLang] || qaData?.translations?.en || {};
  const processData =
    content?.workingProcess?.translations?.[currentLang] || content?.workingProcess?.translations?.en || {};

  const industriesList = aboutTrans.industries || [];
  const teamGroups = aboutTrans.teamGroups || [];

  return (
    <>
      <SeoHead title={t('nav.home')} description={heroDesc} />

      {/* SECTION 1: LIGHT HERO WITH KEY STATS & MOLECULAR STRUCTURES */}
      <section className="border-b border-[#E4E7EC] bg-[#F4F5F7]">
        <div className="container-corporate py-12 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded border border-[#D7262E]/25 bg-white px-3 py-1 text-xs font-semibold text-[#D7262E]">
                {tagline}
              </p>
              <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-[#1F2430] sm:text-4xl lg:text-[42px]">
                {heroHeadline}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5B6270] sm:text-base">{heroDesc}</p>

              <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                <Link to={buildPath('/services')} className="btn-primary min-h-[44px] w-full px-6 py-3 sm:w-auto">
                  <span>{primaryCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to={buildPath('/request-quote')} className="btn-outline min-h-[44px] w-full px-6 py-3 sm:w-auto">
                  {secondaryCta}
                </Link>
              </div>

              {/* Official Statistics Strip */}
              <div className="mt-8 grid grid-cols-1 gap-3 border-t border-[#E4E7EC] pt-6 sm:grid-cols-3">
                {heroStats.map((stat) => (
                  <div key={stat.label} className="rounded border border-[#E4E7EC] bg-white px-4 py-3.5 shadow-subtle">
                    <span className="block font-display text-2xl font-bold text-[#D7262E]">{stat.value}</span>
                    <span className="mt-0.5 block text-xs font-medium text-[#5B6270]">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="grid grid-cols-2 gap-3.5">
                {HERO_STRUCTURES.map((mol) => (
                  <Link
                    key={mol.slug}
                    to={buildPath(`/products/${mol.slug}`)}
                    className="group flex flex-col rounded border border-[#E4E7EC] bg-white p-3.5 shadow-subtle transition-colors hover:border-[#D7262E]"
                  >
                    <div className="flex h-28 items-center justify-center bg-white p-2 sm:h-32">
                      <img
                        src={mol.image}
                        alt={`${mol.name} chemical structure`}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="mt-2.5 border-t border-[#E4E7EC] pt-2">
                      <p className="truncate font-display text-xs font-semibold text-[#1F2430] group-hover:text-[#D7262E]">
                        {mol.name}
                      </p>
                      <p className="text-[11px] text-[#5B6270]">CAS {mol.cas}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: FEATURED CATALOGUE COMPOUNDS */}
      {(featuredProducts.length > 0 || productsError) && (
        <section className="bg-white py-14">
          <div className="container-corporate">
            <div className="section-heading-bar flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1F2430]">{t('home.featuredTitle')}</h2>
                <p className="mt-1 text-sm text-[#5B6270]">{t('home.featuredSubtitle')}</p>
              </div>
              <Link
                to={buildPath('/products')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D7262E] hover:text-[#B81E25]"
              >
                <span>{t('home.viewAllProducts')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {productsError ? (
              <div className="card-corporate mt-8 px-4 py-8 text-center text-sm text-[#5B6270]">
                {t('products.loadError', {
                  defaultValue: 'Unable to connect to the product catalog service. Please try again later.'
                })}
              </div>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featuredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 3: COMPANY AT A GLANCE + VISION & MISSION */}
      <section className="border-y border-[#E4E7EC] bg-[#F4F5F7] py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="font-display text-2xl font-bold text-[#1F2430]">
              {aboutTrans.sectionTitle || t('home.aboutTitle')}
            </h2>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-xl font-bold text-[#1F2430] sm:text-2xl">{aboutTrans.heading}</h3>
              <p className="text-sm leading-relaxed text-[#1F2430] sm:text-[15px]">{aboutTrans.intro}</p>
              <p className="text-sm leading-relaxed text-[#5B6270] sm:text-[15px]">{aboutTrans.expertise}</p>

              {(aboutTrans.vision || aboutTrans.mission) && (
                <div className="grid gap-4 pt-2 sm:grid-cols-2">
                  {aboutTrans.vision && (
                    <div className="rounded border border-[#E4E7EC] bg-white p-4">
                      <h4 className="font-display text-sm font-semibold text-[#D7262E]">
                        {aboutTrans.visionTitle || t('pages.about.visionHeading')}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5B6270]">{aboutTrans.vision}</p>
                    </div>
                  )}
                  {aboutTrans.mission && (
                    <div className="rounded border border-[#E4E7EC] bg-white p-4">
                      <h4 className="font-display text-sm font-semibold text-[#1F2430]">
                        {aboutTrans.missionTitle || t('pages.about.missionHeading')}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5B6270]">{aboutTrans.mission}</p>
                    </div>
                  )}
                </div>
              )}

              <p className="text-xs font-medium text-[#1F2430]">{aboutTrans.commitment}</p>
              <div className="pt-2">
                <Link to={buildPath('/about')} className="btn-outline">
                  <span>{t('home.readMore')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded border border-[#E4E7EC] bg-white p-2 shadow-subtle">
                <img
                  src={aboutImg}
                  alt={aboutTrans.heading || 'Chembros Pharma laboratory'}
                  loading="lazy"
                  className="h-full max-h-[380px] w-full rounded object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: FIVE SPECIALISED DIVISIONS */}
      <section className="bg-white py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="font-display text-2xl font-bold text-[#1F2430]">{t('home.servicesTitle')}</h2>
            <p className="mt-1 text-sm text-[#5B6270]">{t('home.servicesSubtitle')}</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((srv) => {
              const Icon = SERVICE_ICONS[srv.icon] || FlaskConical;
              const title = getLocalizedValue(srv.translations, currentLang, 'title');
              const shortDesc = getLocalizedValue(srv.translations, currentLang, 'shortDescription');
              const imgUrl = resolveAssetUrl(srv.image?.url || '');
              const isDyeDivision = srv.slug === 'fluorescent-dyes-specialty-fluorophores';

              return (
                <article
                  key={srv.id || srv.slug}
                  className={`card-corporate flex flex-col overflow-hidden ${
                    isDyeDivision ? 'border-t-2 border-t-[#E2477A]' : 'border-t-2 border-t-[#D7262E]'
                  }`}
                >
                  {imgUrl && (
                    <div className="flex h-44 w-full items-center justify-center overflow-hidden border-b border-[#E4E7EC] bg-white p-5">
                      <img src={imgUrl} alt={title} loading="lazy" className="max-h-full max-w-full object-contain" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded bg-[#F4F5F7] ${
                          isDyeDivision ? 'text-[#E2477A]' : 'text-[#D7262E]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="font-display text-base font-semibold text-[#1F2430]">{title}</h3>
                    </div>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#5B6270]">{shortDesc}</p>
                    <div className="mt-4 pt-2">
                      <Link
                        to={`${buildPath('/services')}#${srv.slug || srv.id}`}
                        className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                          isDyeDivision
                            ? 'text-[#E2477A] hover:text-[#1F2430]'
                            : 'text-[#D7262E] hover:text-[#1F2430]'
                        }`}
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

      {/* SECTION 5: WHY CHOOSE CHEMBROS PHARMA */}
      <section className="border-y border-[#E4E7EC] bg-[#F4F5F7] py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="font-display text-2xl font-bold text-[#1F2430]">
              {whyData.title || t('home.whyChooseTitle')}
            </h2>
            {whyData.subtitle && <p className="mt-1 text-sm text-[#5B6270]">{whyData.subtitle}</p>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(whyData.items || []).map((item, idx) => {
              const Icon = WHY_ICONS[idx % WHY_ICONS.length];
              return (
                <div key={item.title} className="card-corporate p-5">
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded border border-[#E4E7EC] bg-[#F4F5F7] text-[#D7262E]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#1F2430]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5B6270]">{item.description}</p>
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
            <h2 className="font-display text-2xl font-bold text-[#1F2430]">{rdTrans.title || t('home.rdTitle')}</h2>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <div className="overflow-hidden rounded border border-[#E4E7EC] bg-[#F4F5F7]">
                <img
                  src={resolveAssetUrl(rdData?.image?.url || '/images/lab/lab-fume-hood.jpg')}
                  alt={rdTrans.headline || 'Organic synthesis fume hood'}
                  loading="lazy"
                  className="h-52 w-full object-cover sm:h-64 lg:h-72"
                />
              </div>
              <div className="overflow-hidden rounded border border-[#E4E7EC] bg-[#F4F5F7]">
                <img
                  src={resolveAssetUrl(rdData?.secondaryImage?.url || '/images/lab/lab-rotovap.jpg')}
                  alt={rdTrans.equipmentTitle || 'Rotary evaporation laboratory setup'}
                  loading="lazy"
                  className="h-52 w-full object-cover sm:h-64 lg:h-72"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <h3 className="font-display text-xl font-bold text-[#1F2430] sm:text-2xl">{rdTrans.headline}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5B6270] sm:text-[15px]">{rdTrans.description}</p>
              <h4 className="mt-5 font-display text-sm font-semibold uppercase tracking-wide text-[#1F2430]">
                {rdTrans.equipmentTitle}
              </h4>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {(rdTrans.equipmentList || []).map((eq) => (
                  <li key={eq} className="flex items-start gap-2 text-xs text-[#1F2430] sm:text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D7262E]" />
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

      {/* SECTION 7: QUALITY & TECHNICAL CAPABILITIES */}
      <section className="border-y border-[#E4E7EC] bg-[#F4F5F7] py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="font-display text-2xl font-bold text-[#1F2430]">
              {qaTrans.title || t('home.qualityTitle')}
            </h2>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h3 className="font-display text-xl font-bold text-[#1F2430] sm:text-2xl">{qaTrans.headline}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5B6270] sm:text-[15px]">{qaTrans.description}</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {(qaTrans.pillars || []).slice(0, 4).map((pillar) => (
                  <div key={pillar.title} className="rounded border border-[#E4E7EC] bg-white p-4">
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className="h-4 w-4 shrink-0 text-[#D7262E]" />
                      <h4 className="font-display text-sm font-semibold text-[#1F2430]">{pillar.title}</h4>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5B6270]">{pillar.description}</p>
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
              <div className="overflow-hidden rounded border border-[#E4E7EC] bg-white p-2 shadow-subtle">
                <img
                  src={resolveAssetUrl(qaData?.image?.url || '/images/lab/lab-workstation.jpg')}
                  alt={qaTrans.headline || 'Analytical documentation workstation'}
                  loading="lazy"
                  className="h-full max-h-[380px] w-full rounded object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: 6-STEP WORKING PROCESS */}
      <section className="bg-white py-16">
        <div className="container-corporate">
          <div className="section-heading-bar mb-8">
            <h2 className="font-display text-2xl font-bold text-[#1F2430]">
              {processData.title || t('home.processTitle')}
            </h2>
            {processData.subtitle && <p className="mt-1 text-sm text-[#5B6270]">{processData.subtitle}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {(processData.steps || []).map((step) => (
              <div key={step.stepNumber} className="card-corporate flex flex-col p-5">
                <span className="inline-block font-display text-2xl font-bold text-[#D7262E]">
                  {step.stepNumber}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-[#1F2430]">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5B6270] sm:text-sm">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: INDUSTRIES WE SERVE & TEAM EXPERTISE */}
      {(industriesList.length > 0 || teamGroups.length > 0) && (
        <section className="border-t border-[#E4E7EC] bg-[#F4F5F7] py-16">
          <div className="container-corporate grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="section-heading-bar mb-6">
                <h2 className="font-display text-xl font-bold text-[#1F2430]">
                  {aboutTrans.industriesTitle || t('pages.about.industriesHeading')}
                </h2>
                {aboutTrans.industriesSubtitle && (
                  <p className="mt-1 text-sm text-[#5B6270]">{aboutTrans.industriesSubtitle}</p>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {industriesList.map((ind) => (
                  <div key={ind.title} className="rounded border border-[#E4E7EC] bg-white p-3.5">
                    <div className="flex items-start gap-2">
                      <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D7262E]" />
                      <h3 className="font-display text-xs font-semibold text-[#1F2430]">{ind.title}</h3>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#5B6270]">{ind.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="section-heading-bar mb-6">
                <h2 className="font-display text-xl font-bold text-[#1F2430]">
                  {aboutTrans.teamTitle || t('pages.about.teamHeading')}
                </h2>
                {aboutTrans.teamSubtitle && (
                  <p className="mt-1 text-sm text-[#5B6270]">{aboutTrans.teamSubtitle}</p>
                )}
              </div>
              <div className="space-y-4">
                {teamGroups.map((group) => (
                  <div key={group.title} className="card-corporate p-5">
                    <h3 className="font-display text-sm font-semibold text-[#1F2430]">{group.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5B6270]">{group.description}</p>
                    {group.highlights && (
                      <p className="mt-2.5 text-[11px] font-medium text-[#D7262E]">{group.highlights}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 10: CTA */}
      <CtaBanner />
    </>
  );
};

export default HomePage;
