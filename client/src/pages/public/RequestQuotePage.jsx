import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Paperclip, Send, ShieldCheck } from 'lucide-react';
import api from '../../services/api.js';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedValue } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';
import { DEMO_PRODUCTS } from '../../data/demoProducts.js';

const RequestQuotePage = () => {
  const { t } = useTranslation();
  const { currentLang } = useLocalizedPath();
  const [searchParams] = useSearchParams();

  const [catalogProducts, setCatalogProducts] = useState([]);
  const [formState, setFormState] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    productId: '',
    productName: searchParams.get('service') || '',
    requiredQuantity: '',
    projectRequirements: '',
    message: ''
  });
  const [attachment, setAttachment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const productParam = searchParams.get('product');
    api
      .get('/products', { params: { limit: 50, sort: 'name_asc' } })
      .then(({ data }) => {
        const dbList = data.products || [];
        const total = data.pagination?.total ?? dbList.length;
        const list = total === 0 ? DEMO_PRODUCTS : dbList;
        setCatalogProducts(list);
        if (productParam) {
          const match = list.find((p) => p.slug === productParam || p._id === productParam || p.sku === productParam);
          if (match) {
            setFormState((prev) => ({
              ...prev,
              productId: match._id,
              productName: `${getLocalizedValue(match.translations, currentLang, 'name')} (${match.sku})`
            }));
          }
        }
      })
      .catch(() => {});
  }, [currentLang, searchParams]);

  const handleProductSelect = (e) => {
    const selectedId = e.target.value;
    const match = catalogProducts.find((p) => p._id === selectedId);
    setFormState((prev) => ({
      ...prev,
      productId: selectedId,
      productName: match ? `${getLocalizedValue(match.translations, currentLang, 'name')} (${match.sku})` : prev.productName
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!formState.fullName.trim()) {
      return setFeedback({ type: 'error', text: t('forms.validation.fullNameRequired') });
    }
    if (!/^\S+@\S+\.\S+$/.test(formState.email.trim())) {
      return setFeedback({ type: 'error', text: t('forms.validation.emailInvalid') });
    }
    if (!formState.projectRequirements.trim() && !formState.requiredQuantity.trim()) {
      return setFeedback({ type: 'error', text: t('forms.validation.requirementsRequired') });
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('type', 'quote');
      payload.append('fullName', formState.fullName.trim());
      payload.append('companyName', formState.companyName.trim());
      payload.append('email', formState.email.trim());
      payload.append('phone', formState.phone.trim());
      const selectedProd = catalogProducts.find((p) => p._id === formState.productId);
      if (formState.productId && !selectedProd?.isDemo && /^[0-9a-fA-F]{24}$/.test(formState.productId)) {
        payload.append('product', formState.productId);
      }
      payload.append('productName', formState.productName.trim());
      payload.append('requiredQuantity', formState.requiredQuantity.trim());
      payload.append('projectRequirements', formState.projectRequirements.trim());
      payload.append('message', formState.message.trim());
      payload.append('language', currentLang);
      if (attachment) payload.append('attachment', attachment);

      const { data } = await api.post('/inquiries', payload);
      setFeedback({
        type: 'success',
        text: t('forms.successMessage', { ref: data.inquiry?.inquiryNumber || '' })
      });
      setFormState({
        fullName: '',
        companyName: '',
        email: '',
        phone: '',
        productId: '',
        productName: '',
        requiredQuantity: '',
        projectRequirements: '',
        message: ''
      });
      setAttachment(null);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || t('forms.errorFallback')
      });
    } finally {
      setSubmitting(false);
    }
  };

  const guidanceItems = t('pages.quote.guidanceItems', { returnObjects: true }) || [];

  return (
    <>
      <SeoHead title={t('pages.quote.bannerTitle')} description={t('pages.quote.bannerSubtitle')} />

      <section className="bg-[#1F2430] py-12 text-white">
        <div className="container-corporate">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{t('pages.quote.bannerTitle')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#D0D5DD]">{t('pages.quote.bannerSubtitle')}</p>
        </div>
      </section>

      <section className="bg-[#F4F5F7] py-14">
        <div className="container-corporate grid gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <div className="card-corporate p-5 sm:p-8">
              <h2 className="section-heading-bar mb-6 font-display text-xl font-bold text-[#1F2430]">
                {t('pages.quote.formTitle')}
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
                      value={formState.fullName}
                      onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                      className="input-corporate"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                      {t('forms.companyName')}
                    </label>
                    <input
                      type="text"
                      value={formState.companyName}
                      onChange={(e) => setFormState({ ...formState, companyName: e.target.value })}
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
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="input-corporate"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                      {t('forms.phone')}
                    </label>
                    <input
                      type="text"
                      value={formState.phone}
                      onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                      className="input-corporate"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                      {t('forms.selectProduct')}
                    </label>
                    <select value={formState.productId} onChange={handleProductSelect} className="input-corporate">
                      <option value="">—</option>
                      {catalogProducts.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.sku} — {getLocalizedValue(p.translations, currentLang, 'name')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                      {t('forms.requiredQuantity')} *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={t('forms.quantityPlaceholder')}
                      value={formState.requiredQuantity}
                      onChange={(e) => setFormState({ ...formState, requiredQuantity: e.target.value })}
                      className="input-corporate"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                    {t('forms.customProduct')}
                  </label>
                  <input
                    type="text"
                    value={formState.productName}
                    onChange={(e) => setFormState({ ...formState, productName: e.target.value })}
                    className="input-corporate"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                    {t('forms.projectRequirements')} *
                  </label>
                  <textarea
                    rows="4"
                    required
                    value={formState.projectRequirements}
                    onChange={(e) => setFormState({ ...formState, projectRequirements: e.target.value })}
                    className="input-corporate"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                    {t('forms.additionalMessage')}
                  </label>
                  <textarea
                    rows="2"
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    className="input-corporate"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
                    {t('forms.attachment')}
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="btn-outline cursor-pointer text-xs">
                      <Paperclip className="h-3.5 w-3.5" />
                      <span>{t('forms.chooseFile')}</span>
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                        onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                      />
                    </label>
                    {attachment && (
                      <span className="min-w-0 break-all text-xs text-[#1F2430]">
                        {attachment.name}{' '}
                        <button
                          type="button"
                          onClick={() => setAttachment(null)}
                          className="ml-2 text-[#D7262E] underline"
                        >
                          {t('forms.removeFile')}
                        </button>
                      </span>
                    )}
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full px-6 py-2.5 sm:w-auto">
                  <Send className="h-4 w-4" />
                  <span>{submitting ? t('forms.submitting') : t('forms.submitQuote')}</span>
                </button>
              </form>
            </div>
          </div>

          <aside className="min-w-0 space-y-5 lg:col-span-4">
            <div className="card-corporate p-6">
              <h3 className="section-heading-bar font-display text-base font-bold text-[#1F2430]">
                {t('pages.quote.guidanceTitle')}
              </h3>
              <ul className="mt-4 space-y-3">
                {Array.isArray(guidanceItems) &&
                  guidanceItems.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#1F2430]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D7262E]" />
                      <span>{item}</span>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="card-corporate p-6">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#1F2430]">
                <ShieldCheck className="h-4 w-4 text-[#D7262E]" />
                <span>{t('pages.quote.confidentialityTitle', { defaultValue: 'Confidentiality & Direct Review' })}</span>
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5B6270]">
                {t('pages.quote.confidentialityNote', {
                  defaultValue:
                    'Structures, routes and project specifications are treated in confidence; mutual NDAs are available on request.'
                })}
              </p>
              <p className="mt-3 text-xs font-medium text-[#D7262E]">enquiries@chembrospharma.com</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
};

export default RequestQuotePage;
