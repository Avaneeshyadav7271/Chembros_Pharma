import React, { useEffect, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, ChevronRight, Download, FileText, Mail, Paperclip, Send } from 'lucide-react';
import api from '../../services/api.js';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedValue, resolveAssetUrl } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';
import StockBadge from '../../components/common/StockBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ProductCard from '../../components/public/ProductCard.jsx';

const ProductDetailsPage = () => {
  const { slug } = useParams();
  const { t } = useTranslation();
  const { currentLang, buildPath } = useLocalizedPath();
  const inquirySectionRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  // Direct Product Inquiry Form State
  const [formState, setFormState] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    requiredQuantity: '',
    projectRequirements: '',
    message: ''
  });
  const [attachment, setAttachment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formFeedback, setFormFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setActiveImgIdx(0);
    setFormFeedback(null);

    api
      .get(`/products/slug/${encodeURIComponent(slug)}`)
      .then(({ data }) => {
        if (!active) return;
        setProduct(data.product);
        setRelatedProducts(data.relatedProducts || []);
      })
      .catch(() => {
        if (active) setError(t('products.noResultsTitle'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, t]);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setFormFeedback(null);

    if (!formState.fullName.trim()) {
      return setFormFeedback({ type: 'error', text: t('forms.validation.fullNameRequired') });
    }
    if (!/^\S+@\S+\.\S+$/.test(formState.email.trim())) {
      return setFormFeedback({ type: 'error', text: t('forms.validation.emailInvalid') });
    }
    if (!formState.requiredQuantity.trim() && !formState.projectRequirements.trim()) {
      return setFormFeedback({ type: 'error', text: t('forms.validation.requirementsRequired') });
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('type', 'quote');
      payload.append('fullName', formState.fullName.trim());
      payload.append('companyName', formState.companyName.trim());
      payload.append('email', formState.email.trim());
      payload.append('phone', formState.phone.trim());
      payload.append('product', product._id);
      payload.append('productName', `${getLocalizedValue(product.translations, currentLang, 'name')} (${product.sku})`);
      payload.append('requiredQuantity', formState.requiredQuantity.trim());
      payload.append('projectRequirements', formState.projectRequirements.trim());
      payload.append('message', formState.message.trim());
      payload.append('language', currentLang);
      if (attachment) payload.append('attachment', attachment);

      const { data } = await api.post('/inquiries', payload);
      setFormFeedback({
        type: 'success',
        text: t('forms.successMessage', { ref: data.inquiry?.inquiryNumber || '' })
      });
      setFormState({
        fullName: '',
        companyName: '',
        email: '',
        phone: '',
        requiredQuantity: '',
        projectRequirements: '',
        message: ''
      });
      setAttachment(null);
    } catch (err) {
      setFormFeedback({
        type: 'error',
        text: err.response?.data?.message || t('forms.errorFallback')
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (error || !product) {
    return (
      <div className="container-corporate py-20 text-center">
        <h1 className="text-2xl font-bold text-[#183153]">{t('products.noResultsTitle')}</h1>
        <p className="mt-2 text-sm text-[#687583]">{t('products.noResultsDesc')}</p>
        <Link to={buildPath('/products')} className="btn-primary mt-6">
          {t('home.viewAllProducts')}
        </Link>
      </div>
    );
  }

  const name = getLocalizedValue(product.translations, currentLang, 'name');
  const shortDescription = getLocalizedValue(product.translations, currentLang, 'shortDescription');
  const description = getLocalizedValue(product.translations, currentLang, 'description');
  const specifications =
    product.translations?.[currentLang]?.specifications || product.translations?.en?.specifications || [];
  const categoryName = getLocalizedValue(product.category?.translations, currentLang, 'name');
  const images = product.images?.length ? product.images : [];
  const activeImage = resolveAssetUrl(images[activeImgIdx]?.url || '');
  const tdsUrl = resolveAssetUrl(product.technicalDataSheet?.url || '');
  const sdsUrl = resolveAssetUrl(product.safetyDataSheet?.url || '');

  return (
    <>
      <SeoHead title={`${name} (${product.sku})`} description={shortDescription || description} />

      {/* Breadcrumb */}
      <div className="border-b border-[#E3E8ED] bg-[#F5F7F9] py-3 text-xs text-[#687583]">
        <div className="container-corporate flex flex-wrap items-center gap-1.5">
          <Link to={buildPath('/')} className="hover:text-[#183153]">
            {t('products.details.breadcrumbHome')}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to={buildPath('/products')} className="hover:text-[#183153]">
            {t('products.details.breadcrumbProducts')}
          </Link>
          {categoryName && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                to={`${buildPath('/products')}?category=${product.category.slug}`}
                className="hover:text-[#183153]"
              >
                {categoryName}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-[#183153]">{product.sku}</span>
        </div>
      </div>

      {/* Main Detail Section */}
      <section className="bg-white py-10">
        <div className="container-corporate grid gap-10 lg:grid-cols-12">
          {/* Left: Product Image Viewer */}
          <div className="min-w-0 lg:col-span-5">
            <div className="flex h-64 items-center justify-center rounded border border-[#E3E8ED] bg-[#F5F7F9] p-4 sm:h-80 sm:p-6 lg:h-96">
              {activeImage ? (
                <img src={activeImage} alt={name} className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-sm font-semibold text-[#687583]">{product.sku}</span>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {images.map((img, idx) => (
                  <button
                    key={img.url + idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={`flex h-20 items-center justify-center rounded border bg-[#F5F7F9] p-2 ${
                      idx === activeImgIdx ? 'border-[#183153] ring-1 ring-[#183153]' : 'border-[#E3E8ED]'
                    }`}
                  >
                    <img src={resolveAssetUrl(img.url)} alt="" className="max-h-full max-w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Summary & Chemical Identifiers */}
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <StockBadge status={product.stockStatus} />
              {categoryName && (
                <span className="rounded border border-[#E3E8ED] bg-[#F5F7F9] px-2.5 py-0.5 text-xs font-medium text-[#315B85]">
                  {categoryName}
                </span>
              )}
              <span className="text-xs font-semibold text-[#687583]">
                {t('products.sku')}: {product.sku}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold leading-snug text-[#183153] sm:text-3xl">{name}</h1>
            {shortDescription && <p className="mt-2.5 text-sm leading-relaxed text-[#687583]">{shortDescription}</p>}

            {product.showPrice && product.price !== null && (
              <div className="mt-4 inline-flex items-baseline gap-2 rounded border border-[#E3E8ED] bg-[#F5F7F9] px-3.5 py-2">
                <span className="text-xs font-medium text-[#687583]">{t('products.priceRef')}:</span>
                <span className="text-base font-bold text-[#183153]">
                  {product.currency || 'USD'} {Number(product.price).toLocaleString()}
                </span>
              </div>
            )}

            {/* Chemical Information Table */}
            <div className="mt-6 rounded border border-[#E3E8ED]">
              <div className="border-b border-[#E3E8ED] bg-[#F5F7F9] px-4 py-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#183153]">
                  {t('products.details.chemicalInfo')}
                </h2>
              </div>
              <dl className="divide-y divide-[#E3E8ED] text-sm">
                {[
                  [t('products.sku'), product.sku],
                  [t('products.cas'), product.casNumber || '—'],
                  [t('products.formula'), product.molecularFormula || '—'],
                  [t('products.mw'), product.molecularWeight || '—'],
                  [t('products.purity'), product.purity || '—'],
                  [t('products.appearance'), product.appearance || '—'],
                  [t('products.storage'), product.storageCondition || '—']
                ].map(([label, val]) => (
                  <div key={label} className="grid grid-cols-1 gap-1 px-4 py-2.5 sm:grid-cols-3 sm:gap-4">
                    <dt className="font-medium text-[#687583]">{label}</dt>
                    <dd className="min-w-0 break-words font-medium text-[#303B46] sm:col-span-2">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Pack Sizes */}
            {product.packSizes?.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#183153]">{t('products.packSizes')}:</span>
                {product.packSizes.map((pack) => (
                  <span
                    key={pack}
                    className="rounded border border-[#E3E8ED] bg-[#F5F7F9] px-2.5 py-1 text-xs font-medium text-[#303B46]"
                  >
                    {pack}
                  </span>
                ))}
              </div>
            )}

            {/* Document Downloads */}
            <div className="mt-6 rounded border border-[#E3E8ED] bg-[#F5F7F9] p-4">
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#183153]">
                <FileText className="h-4 w-4 text-[#4D8985]" />
                <span>{t('products.details.documents')}</span>
              </h2>
              {tdsUrl || sdsUrl ? (
                <div className="mt-3 flex flex-wrap gap-3">
                  {tdsUrl && (
                    <a
                      href={tdsUrl}
                      download={product.technicalDataSheet?.filename || `${product.sku}-TDS.pdf`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-outline w-full justify-center bg-white text-xs sm:w-auto"
                    >
                      <Download className="h-3.5 w-3.5 shrink-0 text-[#315B85]" />
                      <span>{t('products.details.downloadTds')}</span>
                    </a>
                  )}
                  {sdsUrl && (
                    <a
                      href={sdsUrl}
                      download={product.safetyDataSheet?.filename || `${product.sku}-SDS.pdf`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-outline w-full justify-center bg-white text-xs sm:w-auto"
                    >
                      <Download className="h-3.5 w-3.5 shrink-0 text-[#4D8985]" />
                      <span>{t('products.details.downloadSds')}</span>
                    </a>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs text-[#687583]">{t('products.details.noDocuments')}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => inquirySectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="btn-primary w-full px-6 py-2.5 sm:w-auto"
              >
                <Send className="h-4 w-4" />
                <span>{t('products.requestQuote')}</span>
              </button>
              <Link
                to={`${buildPath('/contact')}?subject=${encodeURIComponent(`Sales Inquiry: ${product.sku}`)}`}
                className="btn-outline w-full px-6 py-2.5 sm:w-auto"
              >
                <Mail className="h-4 w-4" />
                <span>{t('products.details.contactSales')}</span>
              </Link>
            </div>

            <p className="mt-4 text-xs text-[#687583]">{t('products.details.researchUseNotice')}</p>
          </div>
        </div>
      </section>

      {/* Product Overview & Technical Specifications */}
      <section className="border-y border-[#E3E8ED] bg-[#F5F7F9] py-10">
        <div className="container-corporate grid gap-8 lg:grid-cols-12">
          <div className="card-corporate p-6 lg:col-span-6">
            <h2 className="section-heading-bar text-lg font-bold text-[#183153]">
              {t('products.details.overview')}
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#303B46]">{description}</p>
          </div>

          <div className="card-corporate p-6 lg:col-span-6">
            <h2 className="section-heading-bar text-lg font-bold text-[#183153]">
              {t('products.details.technicalSpecs')}
            </h2>
            {specifications.length > 0 ? (
              <dl className="mt-4 divide-y divide-[#E3E8ED] text-sm">
                {specifications.map((spec, idx) => (
                  <div key={spec.label + idx} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <dt className="text-[#687583]">{spec.label}</dt>
                    <dd className="min-w-0 break-words font-medium text-[#183153] sm:text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-4 text-sm text-[#687583]">{t('products.details.noDocuments')}</p>
            )}
          </div>
        </div>
      </section>

      {/* Inline Product Inquiry & Quote Request Form */}
      <section ref={inquirySectionRef} className="bg-white py-12">
        <div className="container-corporate max-w-4xl">
          <div className="overflow-hidden rounded border border-[#E3E8ED] bg-white shadow-subtle">
            <div className="bg-[#183153] px-6 py-4 text-white">
              <h2 className="text-lg font-bold text-white">{t('products.details.directInquiryTitle')}</h2>
              <p className="mt-1 text-xs text-slate-200">{t('products.details.directInquiryDesc')}</p>
            </div>

            <form onSubmit={handleInquirySubmit} className="space-y-4 p-6">
              {formFeedback && (
                <div
                  className={`flex items-start gap-2 rounded border px-4 py-3 text-sm ${
                    formFeedback.type === 'success'
                      ? 'border-[#4D8985]/40 bg-[#4D8985]/10 text-[#183153]'
                      : 'border-red-300 bg-red-50 text-red-800'
                  }`}
                >
                  {formFeedback.type === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4D8985]" />}
                  <span>{formFeedback.text}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#183153]">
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
                  <label className="mb-1 block text-xs font-semibold text-[#183153]">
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
                  <label className="mb-1 block text-xs font-semibold text-[#183153]">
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
                  <label className="mb-1 block text-xs font-semibold text-[#183153]">{t('forms.phone')}</label>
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
                  <label className="mb-1 block text-xs font-semibold text-[#183153]">{t('forms.productName')}</label>
                  <input
                    type="text"
                    readOnly
                    value={`${name} (${product.sku})`}
                    className="input-corporate bg-[#F5F7F9]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#183153]">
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
                <label className="mb-1 block text-xs font-semibold text-[#183153]">
                  {t('forms.projectRequirements')}
                </label>
                <textarea
                  rows="3"
                  value={formState.projectRequirements}
                  onChange={(e) => setFormState({ ...formState, projectRequirements: e.target.value })}
                  className="input-corporate"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">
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
                    <span className="min-w-0 break-all text-xs text-[#303B46]">
                      {attachment.name}{' '}
                      <button
                        type="button"
                        onClick={() => setAttachment(null)}
                        className="ml-2 text-red-600 underline"
                      >
                        {t('forms.removeFile')}
                      </button>
                    </span>
                  )}
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full px-6 py-2.5 sm:w-auto">
                {submitting ? t('forms.submitting') : t('forms.submitQuote')}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Related Compounds */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-[#E3E8ED] bg-[#F5F7F9] py-12">
          <div className="container-corporate">
            <h2 className="section-heading-bar mb-6 text-xl font-bold text-[#183153]">
              {t('products.details.relatedTitle')}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel._id} product={rel} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default ProductDetailsPage;
