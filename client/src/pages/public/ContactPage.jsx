import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, CheckCircle2, Globe, Mail, MapPin, Phone, Send } from 'lucide-react';
import api from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedText, safeHref } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';

const ContactPage = () => {
  const { t } = useTranslation();
  const { content } = useSite();
  const { currentLang } = useLocalizedPath();
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    subject: searchParams.get('subject') || '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const subj = searchParams.get('subject');
    if (subj) {
      setFormData((prev) => ({ ...prev, subject: subj }));
    }
  }, [searchParams]);

  const company = content?.companyInfo || {};
  const companyName = company.name || t('brand.name');
  const address = getLocalizedText(company.address, currentLang, '').trim();
  const phone = String(company.phone || '').trim();
  const email = company.email || 'enquiries@chembrospharma.com';
  const salesEmail = company.salesEmail || '';
  const website = safeHref(company.socialLinks?.website, {
    allowRelative: false,
    fallback: 'https://www.chembrospharma.com'
  });
  const websiteDisplay = website.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const cleanTel = phone.replace(/[^+\d]/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!formData.fullName.trim()) {
      return setFeedback({ type: 'error', text: t('forms.validation.fullNameRequired') });
    }
    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      return setFeedback({ type: 'error', text: t('forms.validation.emailInvalid') });
    }
    if (!formData.subject.trim()) {
      return setFeedback({ type: 'error', text: t('forms.validation.subjectRequired') });
    }
    if (!formData.message.trim()) {
      return setFeedback({ type: 'error', text: t('forms.validation.messageRequired') });
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/inquiries', {
        type: 'contact',
        ...formData,
        language: currentLang
      });
      setFeedback({
        type: 'success',
        text: t('forms.successMessage', { ref: data.inquiry?.inquiryNumber || '' })
      });
      setFormData({
        fullName: '',
        companyName: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || t('forms.errorFallback')
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title={t('pages.contact.bannerTitle')} description={t('pages.contact.bannerSubtitle')} />

      <section className="bg-[#1F2430] py-12 text-white">
        <div className="container-corporate">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{t('pages.contact.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#D0D5DD]">{t('pages.contact.bannerSubtitle')}</p>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-corporate grid gap-10 lg:grid-cols-12">
          <div className="min-w-0 space-y-5 lg:col-span-5">
            <h2 className="section-heading-bar font-display text-xl font-bold text-[#1F2430]">
              {t('pages.contact.infoTitle')}
            </h2>

            <div className="card-corporate divide-y divide-[#E4E7EC]">
              <div className="flex items-start gap-3.5 p-4">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#D7262E]" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#1F2430]">
                    {t('pages.contact.companyLabel', { defaultValue: 'Company Name' })}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#1F2430]">{companyName}</p>
                </div>
              </div>

              {website && (
                <div className="flex items-start gap-3.5 p-4">
                  <Globe className="mt-0.5 h-5 w-5 shrink-0 text-[#D7262E]" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#1F2430]">
                      {t('pages.contact.websiteLabel', { defaultValue: 'Website' })}
                    </p>
                    <a
                      href={website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block break-all text-sm text-[#D7262E] hover:underline sm:break-normal"
                    >
                      {websiteDisplay}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3.5 p-4">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#D7262E]" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#1F2430]">
                    {t('pages.contact.emailLabel')}
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="mt-1 block break-all text-sm text-[#D7262E] hover:underline sm:break-normal"
                  >
                    {email}
                  </a>
                </div>
              </div>

              {salesEmail && salesEmail.toLowerCase() !== email.toLowerCase() && (
                <div className="flex items-start gap-3.5 p-4">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#1F2430]" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#1F2430]">
                      {t('pages.contact.salesEmailLabel')}
                    </p>
                    <a
                      href={`mailto:${salesEmail}`}
                      className="mt-1 block break-all text-sm text-[#D7262E] hover:underline sm:break-normal"
                    >
                      {salesEmail}
                    </a>
                  </div>
                </div>
              )}

              {phone && cleanTel && (
                <div className="flex items-start gap-3.5 p-4">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#D7262E]" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#1F2430]">
                      {t('pages.contact.phoneLabel')}
                    </p>
                    <a href={`tel:${cleanTel}`} className="mt-1 block text-sm text-[#1F2430] hover:text-[#D7262E]">
                      {phone}
                    </a>
                  </div>
                </div>
              )}

              {address && (
                <div className="flex items-start gap-3.5 p-4">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D7262E]" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#1F2430]">
                      {t('pages.contact.addressLabel')}
                    </p>
                    <p className="mt-1 break-words text-sm leading-relaxed text-[#5B6270]">{address}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="card-corporate p-5 sm:p-8">
              <h2 className="section-heading-bar mb-6 font-display text-xl font-bold text-[#1F2430]">
                {t('pages.contact.formTitle')}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {feedback && (
                  <div
                    className={`flex items-start gap-2 rounded border px-4 py-3 text-sm ${
                      feedback.type === 'success'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : 'border-red-300 bg-red-50 text-red-800'
                    }`}
                  >
                    {feedback.type === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                      {t('forms.fullName')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="input-corporate"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                      {t('forms.companyName')}
                    </label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="input-corporate"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                      {t('forms.businessEmail')} *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="input-corporate"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                      {t('forms.phone')}
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="input-corporate"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                    {t('forms.subject')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="input-corporate"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                    {t('forms.message')} *
                  </label>
                  <textarea
                    rows="5"
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="input-corporate"
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full px-6 py-2.5 sm:w-auto">
                  <Send className="h-4 w-4" />
                  <span>{submitting ? t('forms.submitting') : t('forms.submitInquiry')}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ContactPage;
