import React from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, CheckCircle2, ShieldCheck } from 'lucide-react';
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
  const aboutTrans = about?.translations?.[currentLang] || about?.translations?.en || {};
  const whyItems =
    content?.whyChooseUs?.translations?.[currentLang]?.items ||
    content?.whyChooseUs?.translations?.en?.items ||
    [];
  const heading = getLocalizedValue(about?.translations, currentLang, 'heading');
  const intro = getLocalizedValue(about?.translations, currentLang, 'intro');
  const expertise = getLocalizedValue(about?.translations, currentLang, 'expertise');
  const capabilities = getLocalizedValue(about?.translations, currentLang, 'capabilities');
  const infrastructure = getLocalizedValue(about?.translations, currentLang, 'infrastructure');
  const commitment = getLocalizedValue(about?.translations, currentLang, 'commitment');
  const imgUrl = resolveAssetUrl(about?.image?.url || '/images/lab/lab-rotovap.jpg');

  const values = aboutTrans.values || [];
  const teamGroups = aboutTrans.teamGroups || [];
  const teamCapabilities = aboutTrans.teamCapabilities || [];
  const industries = aboutTrans.industries || [];

  return (
    <>
      <SeoHead title={t('pages.about.bannerTitle')} description={t('pages.about.bannerSubtitle')} />

      <section className="bg-[#1F2430] py-12 text-white">
        <div className="container-corporate">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{t('pages.about.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#D0D5DD]">{t('pages.about.bannerSubtitle')}</p>
        </div>
      </section>

      {/* Company at a Glance */}
      <section className="bg-white py-14">
        <div className="container-corporate grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded border border-[#E4E7EC] bg-[#F4F5F7] p-2">
              <img src={imgUrl} alt={heading || 'Chembros Pharma laboratory'} className="w-full rounded object-cover" />
            </div>
          </div>
          <div className="space-y-4 lg:col-span-7">
            <h2 className="section-heading-bar font-display text-2xl font-bold text-[#1F2430]">{heading}</h2>
            <p className="text-sm leading-relaxed text-[#1F2430] sm:text-base">{intro}</p>
            <p className="text-sm leading-relaxed text-[#5B6270] sm:text-base">{expertise}</p>
          </div>
        </div>
      </section>

      {/* Vision, Mission & Values */}
      {(aboutTrans.vision || aboutTrans.mission || values.length > 0) && (
        <section className="border-t border-[#E4E7EC] bg-[#F4F5F7] py-14">
          <div className="container-corporate space-y-10">
            <div className="grid gap-6 md:grid-cols-2">
              {aboutTrans.vision && (
                <div className="card-corporate border-t-2 border-t-[#D7262E] p-6">
                  <h3 className="font-display text-lg font-semibold text-[#1F2430]">
                    {aboutTrans.visionTitle || t('pages.about.visionHeading')}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5B6270]">{aboutTrans.vision}</p>
                </div>
              )}
              {aboutTrans.mission && (
                <div className="card-corporate border-t-2 border-t-[#1F2430] p-6">
                  <h3 className="font-display text-lg font-semibold text-[#1F2430]">
                    {aboutTrans.missionTitle || t('pages.about.missionHeading')}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5B6270]">{aboutTrans.mission}</p>
                </div>
              )}
            </div>

            {values.length > 0 && (
              <div>
                <h3 className="section-heading-bar mb-6 font-display text-xl font-bold text-[#1F2430]">
                  {aboutTrans.valuesTitle || t('pages.about.valuesHeading')}
                </h3>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {values.map((val) => (
                    <div key={val.title} className="card-corporate p-5">
                      <ShieldCheck className="mb-2.5 h-4 w-4 text-[#D7262E]" />
                      <h4 className="font-display text-sm font-semibold text-[#1F2430]">{val.title}</h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5B6270]">{val.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Team & Technical Capabilities */}
      <section className="border-t border-[#E4E7EC] bg-white py-14">
        <div className="container-corporate space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            {teamGroups.length > 0 ? (
              teamGroups.map((group) => (
                <div key={group.title} className="card-corporate p-6">
                  <h3 className="font-display text-lg font-semibold text-[#1F2430]">{group.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5B6270]">{group.description}</p>
                  {group.highlights && (
                    <p className="mt-3 text-xs font-semibold text-[#D7262E]">{group.highlights}</p>
                  )}
                </div>
              ))
            ) : (
              <>
                <div className="card-corporate p-6">
                  <h3 className="font-display text-lg font-semibold text-[#1F2430]">
                    {t('pages.about.expertiseHeading')}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5B6270]">{expertise}</p>
                </div>
                <div className="card-corporate p-6">
                  <h3 className="font-display text-lg font-semibold text-[#1F2430]">
                    {t('pages.about.capabilitiesHeading')}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5B6270]">{capabilities}</p>
                </div>
              </>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="card-corporate p-6">
              <h3 className="font-display text-lg font-semibold text-[#1F2430]">
                {t('pages.about.infrastructureHeading')}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5B6270]">{infrastructure}</p>
            </div>
            <div className="card-corporate p-6">
              <h3 className="font-display text-lg font-semibold text-[#1F2430]">
                {t('pages.about.commitmentHeading')}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5B6270]">{commitment}</p>
            </div>
          </div>

          {teamCapabilities.length > 0 && (
            <div className="rounded border border-[#E4E7EC] bg-[#F4F5F7] p-6">
              <h3 className="font-display text-base font-semibold text-[#1F2430]">
                {t('pages.about.capabilitiesHeading')}
              </h3>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {teamCapabilities.map((cap) => (
                  <span
                    key={cap}
                    className="inline-flex items-center gap-1.5 rounded border border-[#E4E7EC] bg-white px-3 py-1.5 text-xs font-medium text-[#1F2430]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#D7262E]" />
                    <span>{cap}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Industries Served */}
      {industries.length > 0 && (
        <section className="border-t border-[#E4E7EC] bg-[#F4F5F7] py-14">
          <div className="container-corporate">
            <h2 className="section-heading-bar mb-2 font-display text-2xl font-bold text-[#1F2430]">
              {aboutTrans.industriesTitle || t('pages.about.industriesHeading')}
            </h2>
            {aboutTrans.industriesSubtitle && (
              <p className="mb-8 text-sm text-[#5B6270]">{aboutTrans.industriesSubtitle}</p>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {industries.map((ind) => (
                <div key={ind.title} className="card-corporate p-5">
                  <div className="flex items-start gap-2.5">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D7262E]" />
                    <div>
                      <h3 className="font-display text-sm font-semibold text-[#1F2430]">{ind.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5B6270]">{ind.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us Summary (if team/about read on mobile) */}
      {whyItems.length > 0 && (
        <section className="border-t border-[#E4E7EC] bg-white py-14">
          <div className="container-corporate">
            <h2 className="section-heading-bar mb-8 font-display text-2xl font-bold text-[#1F2430]">
              {t('home.whyChooseTitle')}
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {whyItems.map((item) => (
                <div key={item.title} className="card-corporate p-5">
                  <h3 className="font-display text-sm font-semibold text-[#1F2430]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5B6270]">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBanner />
    </>
  );
};

export default AboutPage;
