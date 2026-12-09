import React, { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import api from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { resolveAssetUrl } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

const SECTIONS = [
  { key: 'hero', label: 'Hero & Banner' },
  { key: 'about', label: 'About Us' },
  { key: 'services', label: 'Services' },
  { key: 'rd_qa', label: 'R&D & Quality' },
  { key: 'process_cta', label: 'Process & CTA' },
  { key: 'footer_legal', label: 'Footer & Legal' }
];

const AdminContentPage = () => {
  const { refreshSiteData } = useSite();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sectionTab, setSectionTab] = useState('hero');
  const [langTab, setLangTab] = useState('en');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    api
      .get('/admin/content')
      .then(({ data }) => setContent(data.content))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const uploadImageFor = async (file, folder, onComplete) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);
    try {
      const { data } = await api.post('/admin/content/upload', formData);
      onComplete(data.asset);
      setFeedback('Image uploaded. Remember to click Save Content Changes.');
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Image upload failed.');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback('');
    try {
      const { data } = await api.put('/admin/content', {
        banner: content.banner,
        hero: content.hero,
        about: content.about,
        services: content.services,
        whyChooseUs: content.whyChooseUs,
        researchDevelopment: content.researchDevelopment,
        qualityAssurance: content.qualityAssurance,
        workingProcess: content.workingProcess,
        cta: content.cta,
        footer: content.footer,
        legal: content.legal
      });
      setContent(data.content);
      await refreshSiteData();
      setFeedback('Website content saved and published to the public website.');
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Failed to save website content.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !content) return <LoadingSpinner />;

  const updateSectionTranslation = (sectionKey, field, value) => {
    setContent((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        translations: {
          ...prev[sectionKey]?.translations,
          [langTab]: {
            ...prev[sectionKey]?.translations?.[langTab],
            [field]: value
          }
        }
      }
    }));
  };

  const updateServiceItem = (idx, field, value, isTranslation = true) => {
    setContent((prev) => {
      const services = [...(prev.services || [])];
      if (isTranslation) {
        services[idx] = {
          ...services[idx],
          translations: {
            ...services[idx].translations,
            [langTab]: {
              ...services[idx].translations?.[langTab],
              [field]: value
            }
          }
        };
      } else {
        services[idx] = { ...services[idx], [field]: value };
      }
      return { ...prev, services };
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#687583]">
          Edit multilingual headings, descriptions, images, services, and legal texts without editing source code.
        </p>
        <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Content Changes'}</span>
        </button>
      </div>

      {feedback && (
        <div className="rounded border border-[#4D8985]/40 bg-[#4D8985]/10 px-4 py-2.5 text-xs font-medium text-[#183153]">
          {feedback}
        </div>
      )}

      {/* Section & Language Switchers */}
      <div className="card-corporate flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap gap-1.5">
          {SECTIONS.map((sec) => (
            <button
              key={sec.key}
              type="button"
              onClick={() => setSectionTab(sec.key)}
              className={`rounded border px-3 py-1.5 text-xs font-semibold ${
                sectionTab === sec.key
                  ? 'border-[#183153] bg-[#183153] text-white'
                  : 'border-[#E3E8ED] bg-white text-[#303B46] hover:border-[#315B85]'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded border border-[#E3E8ED] bg-[#F5F7F9] p-1">
          {[
            { code: 'en', label: 'EN' },
            { code: 'fr', label: 'FR' },
            { code: 'zh', label: 'ZH' }
          ].map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLangTab(l.code)}
              className={`rounded px-3 py-1 text-xs font-semibold ${
                langTab === l.code ? 'bg-white text-[#183153] shadow-sm' : 'text-[#687583]'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section Editors */}
      {sectionTab === 'hero' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-corporate space-y-4 p-5">
            <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
              Hero Section ({langTab.toUpperCase()})
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Hero Headline</label>
              <input
                type="text"
                value={content.hero?.translations?.[langTab]?.headline || ''}
                onChange={(e) => updateSectionTranslation('hero', 'headline', e.target.value)}
                className="input-corporate"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Hero Description</label>
              <textarea
                rows="3"
                value={content.hero?.translations?.[langTab]?.description || ''}
                onChange={(e) => updateSectionTranslation('hero', 'description', e.target.value)}
                className="input-corporate"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Primary CTA Label</label>
                <input
                  type="text"
                  value={content.hero?.translations?.[langTab]?.primaryCta || ''}
                  onChange={(e) => updateSectionTranslation('hero', 'primaryCta', e.target.value)}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Secondary CTA Label</label>
                <input
                  type="text"
                  value={content.hero?.translations?.[langTab]?.secondaryCta || ''}
                  onChange={(e) => updateSectionTranslation('hero', 'secondaryCta', e.target.value)}
                  className="input-corporate"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#183153]">Hero Background Photo</label>
              {content.hero?.image?.url && (
                <img
                  src={resolveAssetUrl(content.hero.image.url)}
                  alt="Hero preview"
                  className="mb-2 h-36 w-full rounded border border-[#E3E8ED] object-cover"
                />
              )}
              <label className="btn-outline cursor-pointer text-xs">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload New Hero Image</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={(e) =>
                    uploadImageFor(e.target.files?.[0], 'cms/hero', (asset) =>
                      setContent((prev) => ({ ...prev, hero: { ...prev.hero, image: asset } }))
                    )
                  }
                />
              </label>
            </div>
          </div>

          <div className="card-corporate space-y-4 p-5">
            <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
              Top Announcement Banner ({langTab.toUpperCase()})
            </h2>
            <label className="flex items-center gap-2 text-xs font-medium text-[#183153]">
              <input
                type="checkbox"
                checked={Boolean(content.banner?.isActive)}
                onChange={(e) =>
                  setContent((prev) => ({ ...prev, banner: { ...prev.banner, isActive: e.target.checked } }))
                }
              />
              <span>Display announcement banner across top of public website</span>
            </label>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Banner Message</label>
              <input
                type="text"
                value={content.banner?.translations?.[langTab]?.text || ''}
                onChange={(e) => updateSectionTranslation('banner', 'text', e.target.value)}
                className="input-corporate"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Link Label</label>
                <input
                  type="text"
                  value={content.banner?.translations?.[langTab]?.ctaLabel || ''}
                  onChange={(e) => updateSectionTranslation('banner', 'ctaLabel', e.target.value)}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Destination Route</label>
                <input
                  type="text"
                  value={content.banner?.link || '/products'}
                  onChange={(e) =>
                    setContent((prev) => ({ ...prev, banner: { ...prev.banner, link: e.target.value } }))
                  }
                  className="input-corporate"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {sectionTab === 'about' && (
        <div className="card-corporate space-y-4 p-5">
          <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
            About Company ({langTab.toUpperCase()})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Section Title</label>
              <input
                type="text"
                value={content.about?.translations?.[langTab]?.sectionTitle || ''}
                onChange={(e) => updateSectionTranslation('about', 'sectionTitle', e.target.value)}
                className="input-corporate"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Main Heading</label>
              <input
                type="text"
                value={content.about?.translations?.[langTab]?.heading || ''}
                onChange={(e) => updateSectionTranslation('about', 'heading', e.target.value)}
                className="input-corporate"
              />
            </div>
          </div>
          {['intro', 'expertise', 'capabilities', 'infrastructure', 'commitment'].map((field) => (
            <div key={field}>
              <label className="mb-1 block text-xs font-semibold capitalize text-[#183153]">{field}</label>
              <textarea
                rows="3"
                value={content.about?.translations?.[langTab]?.[field] || ''}
                onChange={(e) => updateSectionTranslation('about', field, e.target.value)}
                className="input-corporate"
              />
            </div>
          ))}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#183153]">About Laboratory Image</label>
            <label className="btn-outline cursor-pointer text-xs">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload About Image</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) =>
                  uploadImageFor(e.target.files?.[0], 'cms/about', (asset) =>
                    setContent((prev) => ({ ...prev, about: { ...prev.about, image: asset } }))
                  )
                }
              />
            </label>
          </div>
        </div>
      )}

      {sectionTab === 'services' && (
        <div className="space-y-4">
          {(content.services || []).map((srv, idx) => (
            <div key={srv.id || idx} className="card-corporate space-y-3 p-5">
              <div className="flex items-center justify-between border-b border-[#E3E8ED] pb-2">
                <h3 className="text-sm font-bold text-[#183153]">
                  Service {idx + 1}: {srv.translations?.[langTab]?.title || srv.slug}
                </h3>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={srv.isActive !== false}
                    onChange={(e) => updateServiceItem(idx, 'isActive', e.target.checked, false)}
                  />
                  <span>Active</span>
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#183153]">
                    Service Title ({langTab.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    value={srv.translations?.[langTab]?.title || ''}
                    onChange={(e) => updateServiceItem(idx, 'title', e.target.value)}
                    className="input-corporate"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#183153]">Service Image</label>
                  <label className="btn-outline cursor-pointer text-xs">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Replace Photo</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={(e) =>
                        uploadImageFor(e.target.files?.[0], 'cms/services', (asset) =>
                          updateServiceItem(idx, 'image', asset, false)
                        )
                      }
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Short Description</label>
                <textarea
                  rows="2"
                  value={srv.translations?.[langTab]?.shortDescription || ''}
                  onChange={(e) => updateServiceItem(idx, 'shortDescription', e.target.value)}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Full Description</label>
                <textarea
                  rows="3"
                  value={srv.translations?.[langTab]?.fullDescription || ''}
                  onChange={(e) => updateServiceItem(idx, 'fullDescription', e.target.value)}
                  className="input-corporate"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {sectionTab === 'rd_qa' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-corporate space-y-4 p-5">
            <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
              Research & Development ({langTab.toUpperCase()})
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Headline</label>
              <input
                type="text"
                value={content.researchDevelopment?.translations?.[langTab]?.headline || ''}
                onChange={(e) => updateSectionTranslation('researchDevelopment', 'headline', e.target.value)}
                className="input-corporate"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Description</label>
              <textarea
                rows="4"
                value={content.researchDevelopment?.translations?.[langTab]?.description || ''}
                onChange={(e) => updateSectionTranslation('researchDevelopment', 'description', e.target.value)}
                className="input-corporate"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">
                Equipment List (one per line)
              </label>
              <textarea
                rows="5"
                value={(content.researchDevelopment?.translations?.[langTab]?.equipmentList || []).join('\n')}
                onChange={(e) =>
                  updateSectionTranslation(
                    'researchDevelopment',
                    'equipmentList',
                    e.target.value.split('\n').filter((line) => line.trim())
                  )
                }
                className="input-corporate"
              />
            </div>
          </div>

          <div className="card-corporate space-y-4 p-5">
            <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
              Quality Assurance ({langTab.toUpperCase()})
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Headline</label>
              <input
                type="text"
                value={content.qualityAssurance?.translations?.[langTab]?.headline || ''}
                onChange={(e) => updateSectionTranslation('qualityAssurance', 'headline', e.target.value)}
                className="input-corporate"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Description</label>
              <textarea
                rows="4"
                value={content.qualityAssurance?.translations?.[langTab]?.description || ''}
                onChange={(e) => updateSectionTranslation('qualityAssurance', 'description', e.target.value)}
                className="input-corporate"
              />
            </div>
          </div>
        </div>
      )}

      {sectionTab === 'process_cta' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-corporate space-y-4 p-5">
            <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
              CTA Section ({langTab.toUpperCase()})
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">CTA Headline</label>
              <input
                type="text"
                value={content.cta?.translations?.[langTab]?.headline || ''}
                onChange={(e) => updateSectionTranslation('cta', 'headline', e.target.value)}
                className="input-corporate"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">CTA Description</label>
              <textarea
                rows="3"
                value={content.cta?.translations?.[langTab]?.description || ''}
                onChange={(e) => updateSectionTranslation('cta', 'description', e.target.value)}
                className="input-corporate"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">CTA Button Label</label>
              <input
                type="text"
                value={content.cta?.translations?.[langTab]?.buttonLabel || ''}
                onChange={(e) => updateSectionTranslation('cta', 'buttonLabel', e.target.value)}
                className="input-corporate"
              />
            </div>
          </div>

          <div className="card-corporate space-y-4 p-5">
            <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
              Working Process Steps ({langTab.toUpperCase()})
            </h2>
            {(content.workingProcess?.translations?.[langTab]?.steps || []).map((step, idx) => (
              <div key={step.stepNumber || idx} className="rounded border border-[#E3E8ED] p-3 space-y-2">
                <input
                  type="text"
                  value={step.title || ''}
                  onChange={(e) => {
                    const nextSteps = [...(content.workingProcess?.translations?.[langTab]?.steps || [])];
                    nextSteps[idx] = { ...nextSteps[idx], title: e.target.value };
                    updateSectionTranslation('workingProcess', 'steps', nextSteps);
                  }}
                  className="input-corporate py-1.5 text-xs font-semibold"
                />
                <textarea
                  rows="2"
                  value={step.description || ''}
                  onChange={(e) => {
                    const nextSteps = [...(content.workingProcess?.translations?.[langTab]?.steps || [])];
                    nextSteps[idx] = { ...nextSteps[idx], description: e.target.value };
                    updateSectionTranslation('workingProcess', 'steps', nextSteps);
                  }}
                  className="input-corporate py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {sectionTab === 'footer_legal' && (
        <div className="card-corporate space-y-4 p-5">
          <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
            Footer & Legal Texts ({langTab.toUpperCase()})
          </h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Footer Company Summary</label>
            <textarea
              rows="3"
              value={content.footer?.translations?.[langTab]?.description || ''}
              onChange={(e) => updateSectionTranslation('footer', 'description', e.target.value)}
              className="input-corporate"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Copyright Line</label>
            <input
              type="text"
              value={content.footer?.translations?.[langTab]?.copyright || ''}
              onChange={(e) => updateSectionTranslation('footer', 'copyright', e.target.value)}
              className="input-corporate"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Privacy Policy</label>
            <textarea
              rows="4"
              value={content.legal?.privacyPolicy?.[langTab] || ''}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  legal: {
                    ...prev.legal,
                    privacyPolicy: { ...prev.legal?.privacyPolicy, [langTab]: e.target.value }
                  }
                }))
              }
              className="input-corporate"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Terms & Conditions</label>
            <textarea
              rows="4"
              value={content.legal?.terms?.[langTab] || ''}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  legal: {
                    ...prev.legal,
                    terms: { ...prev.legal?.terms, [langTab]: e.target.value }
                  }
                }))
              }
              className="input-corporate"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContentPage;
