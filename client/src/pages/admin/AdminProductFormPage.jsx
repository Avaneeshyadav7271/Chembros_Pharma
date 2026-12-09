import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Save, Trash2, Upload } from 'lucide-react';
import api from '../../services/api.js';
import { resolveAssetUrl } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

const emptyLangBlock = () => ({
  name: '',
  shortDescription: '',
  description: '',
  specifications: [{ label: '', value: '' }]
});

const AdminProductFormPage = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [activeLangTab, setActiveLangTab] = useState('en');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    sku: '',
    slug: '',
    category: '',
    casNumber: '',
    molecularFormula: '',
    molecularWeight: '',
    purity: '',
    appearance: '',
    storageCondition: '',
    packSizesText: '10 mg, 25 mg, 50 mg, 100 mg',
    price: '',
    currency: 'USD',
    showPrice: false,
    quantity: 10,
    minStockLevel: 5,
    status: 'active',
    isFeatured: false
  });

  const [translations, setTranslations] = useState({
    en: emptyLangBlock(),
    fr: emptyLangBlock(),
    zh: emptyLangBlock()
  });

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [existingTds, setExistingTds] = useState(null);
  const [existingSds, setExistingSds] = useState(null);
  const [tdsFile, setTdsFile] = useState(null);
  const [sdsFile, setSdsFile] = useState(null);
  const [removeTds, setRemoveTds] = useState(false);
  const [removeSds, setRemoveSds] = useState(false);

  useEffect(() => {
    api
      .get('/admin/categories')
      .then(({ data }) => {
        const list = data.categories || [];
        setCategories(list);
        if (!isEditing && list.length > 0) {
          setForm((prev) => ({ ...prev, category: prev.category || list[0]._id }));
        }
      })
      .catch(() => {});
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing) return;
    setLoading(true);
    api
      .get(`/admin/products/${id}`)
      .then(({ data }) => {
        const p = data.product;
        setForm({
          sku: p.sku || '',
          slug: p.slug || '',
          category: p.category?._id || p.category || '',
          casNumber: p.casNumber || '',
          molecularFormula: p.molecularFormula || '',
          molecularWeight: p.molecularWeight || '',
          purity: p.purity || '',
          appearance: p.appearance || '',
          storageCondition: p.storageCondition || '',
          packSizesText: (p.packSizes || []).join(', '),
          price: p.price !== null && p.price !== undefined ? String(p.price) : '',
          currency: p.currency || 'USD',
          showPrice: Boolean(p.showPrice),
          quantity: p.quantity ?? 0,
          minStockLevel: p.minStockLevel ?? 5,
          status: p.status || 'draft',
          isFeatured: Boolean(p.isFeatured)
        });

        const mapLang = (l) => ({
          name: p.translations?.[l]?.name || '',
          shortDescription: p.translations?.[l]?.shortDescription || '',
          description: p.translations?.[l]?.description || '',
          specifications:
            p.translations?.[l]?.specifications?.length > 0
              ? p.translations[l].specifications
              : [{ label: '', value: '' }]
        });
        setTranslations({ en: mapLang('en'), fr: mapLang('fr'), zh: mapLang('zh') });
        setExistingImages(p.images || []);
        setExistingTds(p.technicalDataSheet?.url ? p.technicalDataSheet : null);
        setExistingSds(p.safetyDataSheet?.url ? p.safetyDataSheet : null);
      })
      .catch(() => setError('Could not load product details.'))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  const updateLangField = (lang, field, value) => {
    setTranslations((prev) => ({
      ...prev,
      [lang]: { ...prev[lang], [field]: value }
    }));
  };

  const updateSpecRow = (lang, idx, key, value) => {
    setTranslations((prev) => {
      const specs = [...prev[lang].specifications];
      specs[idx] = { ...specs[idx], [key]: value };
      return { ...prev, [lang]: { ...prev[lang], specifications: specs } };
    });
  };

  const addSpecRow = (lang) => {
    setTranslations((prev) => ({
      ...prev,
      [lang]: {
        ...prev[lang],
        specifications: [...prev[lang].specifications, { label: '', value: '' }]
      }
    }));
  };

  const removeSpecRow = (lang, idx) => {
    setTranslations((prev) => {
      const filtered = prev[lang].specifications.filter((_, i) => i !== idx);
      return {
        ...prev,
        [lang]: {
          ...prev[lang],
          specifications: filtered.length ? filtered : [{ label: '', value: '' }]
        }
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.sku.trim()) return setError('Product SKU is required.');
    if (!translations.en.name.trim()) return setError('English product name is required.');
    if (!form.category) return setError('Please select a category.');

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append('sku', form.sku.trim().toUpperCase());
      if (form.slug.trim()) payload.append('slug', form.slug.trim());
      payload.append('category', form.category);
      payload.append('casNumber', form.casNumber.trim());
      payload.append('molecularFormula', form.molecularFormula.trim());
      payload.append('molecularWeight', form.molecularWeight.trim());
      payload.append('purity', form.purity.trim());
      payload.append('appearance', form.appearance.trim());
      payload.append('storageCondition', form.storageCondition.trim());
      payload.append(
        'packSizes',
        JSON.stringify(
          form.packSizesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      payload.append('price', form.price);
      payload.append('currency', form.currency);
      payload.append('showPrice', String(form.showPrice));
      payload.append('quantity', String(form.quantity));
      payload.append('minStockLevel', String(form.minStockLevel));
      payload.append('status', form.status);
      payload.append('isFeatured', String(form.isFeatured));
      payload.append('translations', JSON.stringify(translations));
      payload.append('existingImages', JSON.stringify(existingImages));

      for (const file of newImages) {
        payload.append('images', file);
      }
      if (tdsFile) payload.append('technicalDataSheet', tdsFile);
      if (sdsFile) payload.append('safetyDataSheet', sdsFile);
      if (removeTds) payload.append('removeTds', 'true');
      if (removeSds) payload.append('removeSds', 'true');

      if (isEditing) {
        await api.put(`/admin/products/${id}`, payload);
      } else {
        await api.post('/admin/products', payload);
      }
      navigate('/admin/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/admin/products" className="btn-outline text-xs">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Products</span>
        </Link>
        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : isEditing ? 'Update Product' : 'Create Product'}</span>
        </button>
      </div>

      {error && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Multilingual Content */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          <div className="card-corporate overflow-hidden">
            <div className="flex flex-wrap border-b border-[#E3E8ED] bg-[#F5F7F9]">
              {[
                { key: 'en', label: 'English (EN)' },
                { key: 'fr', label: 'Français (FR)' },
                { key: 'zh', label: '中文 (ZH)' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveLangTab(tab.key)}
                  className={`px-5 py-3 text-xs font-semibold transition-colors ${
                    activeLangTab === tab.key
                      ? 'border-b-2 border-[#183153] bg-white text-[#183153]'
                      : 'text-[#687583] hover:text-[#183153]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="space-y-4 p-5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">
                  Product Name ({activeLangTab.toUpperCase()}) {activeLangTab === 'en' ? '*' : ''}
                </label>
                <input
                  type="text"
                  required={activeLangTab === 'en'}
                  value={translations[activeLangTab].name}
                  onChange={(e) => updateLangField(activeLangTab, 'name', e.target.value)}
                  className="input-corporate"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">
                  Short Description ({activeLangTab.toUpperCase()})
                </label>
                <textarea
                  rows="2"
                  value={translations[activeLangTab].shortDescription}
                  onChange={(e) => updateLangField(activeLangTab, 'shortDescription', e.target.value)}
                  className="input-corporate"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">
                  Full Description ({activeLangTab.toUpperCase()})
                </label>
                <textarea
                  rows="4"
                  value={translations[activeLangTab].description}
                  onChange={(e) => updateLangField(activeLangTab, 'description', e.target.value)}
                  className="input-corporate"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#183153]">
                    Technical Specifications ({activeLangTab.toUpperCase()})
                  </label>
                  <button
                    type="button"
                    onClick={() => addSpecRow(activeLangTab)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#315B85] hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Row</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {translations[activeLangTab].specifications.map((spec, idx) => (
                    <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-11">
                      <input
                        type="text"
                        placeholder="Parameter (e.g., Assay)"
                        value={spec.label}
                        onChange={(e) => updateSpecRow(activeLangTab, idx, 'label', e.target.value)}
                        className="input-corporate py-1.5 text-xs sm:col-span-5"
                      />
                      <input
                        type="text"
                        placeholder="Value (e.g., >= 98.5%)"
                        value={spec.value}
                        onChange={(e) => updateSpecRow(activeLangTab, idx, 'value', e.target.value)}
                        className="input-corporate py-1.5 text-xs sm:col-span-5"
                      />
                      <button
                        type="button"
                        onClick={() => removeSpecRow(activeLangTab, idx)}
                        className="flex min-h-[34px] items-center justify-center rounded border border-[#E3E8ED] text-red-600 hover:bg-red-50 sm:col-span-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Chemical Identifiers */}
          <div className="card-corporate p-5">
            <h2 className="section-heading-bar mb-4 text-sm font-bold uppercase tracking-wide text-[#183153]">
              Chemical Properties (Shared Across Languages)
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">CAS Number</label>
                <input
                  type="text"
                  value={form.casNumber}
                  onChange={(e) => setForm({ ...form, casNumber: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Molecular Formula</label>
                <input
                  type="text"
                  value={form.molecularFormula}
                  onChange={(e) => setForm({ ...form, molecularFormula: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Molecular Weight</label>
                <input
                  type="text"
                  value={form.molecularWeight}
                  onChange={(e) => setForm({ ...form, molecularWeight: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Purity</label>
                <input
                  type="text"
                  value={form.purity}
                  onChange={(e) => setForm({ ...form, purity: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Appearance</label>
                <input
                  type="text"
                  value={form.appearance}
                  onChange={(e) => setForm({ ...form, appearance: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Storage Condition</label>
                <input
                  type="text"
                  value={form.storageCondition}
                  onChange={(e) => setForm({ ...form, storageCondition: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#183153]">
                  Pack Sizes (Comma Separated)
                </label>
                <input
                  type="text"
                  value={form.packSizesText}
                  onChange={(e) => setForm({ ...form, packSizesText: e.target.value })}
                  className="input-corporate"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Metadata, Stock, Images & Documents */}
        <div className="min-w-0 space-y-6 lg:col-span-4">
          <div className="card-corporate space-y-4 p-5">
            <h2 className="section-heading-bar text-sm font-bold uppercase tracking-wide text-[#183153]">
              Catalog & Inventory
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">SKU *</label>
              <input
                type="text"
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                className="input-corporate"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">
                URL Slug (auto-generated if blank)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="input-corporate"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Category *</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-corporate"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.translations?.en?.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Available Qty</label>
                <input
                  type="number"
                  min="0"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Min Stock Level</label>
                <input
                  type="number"
                  min="0"
                  value={form.minStockLevel}
                  onChange={(e) => setForm({ ...form, minStockLevel: Number(e.target.value) })}
                  className="input-corporate"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Reference Price (Opt.)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="input-corporate"
                >
                  <option value="active">Active (Published)</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#303B46]">
              <input
                type="checkbox"
                checked={form.showPrice}
                onChange={(e) => setForm({ ...form, showPrice: e.target.checked })}
              />
              <span>Display optional reference price on public page</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-[#303B46]">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              <span>Feature on homepage</span>
            </label>
          </div>

          {/* Product Images */}
          <div className="card-corporate space-y-3 p-5">
            <h2 className="section-heading-bar text-sm font-bold uppercase tracking-wide text-[#183153]">
              Product / Structure Images
            </h2>
            {existingImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {existingImages.map((img, idx) => (
                  <div key={img.url + idx} className="relative rounded border border-[#E3E8ED] bg-[#F5F7F9] p-1">
                    <img src={resolveAssetUrl(img.url)} alt="" className="h-16 w-full object-contain" />
                    <button
                      type="button"
                      onClick={() => setExistingImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute right-1 top-1 rounded bg-white p-0.5 text-red-600 shadow"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <label className="btn-outline w-full cursor-pointer justify-center text-xs">
              <Upload className="h-3.5 w-3.5" />
              <span>Select Product Images</span>
              <input
                type="file"
                multiple
                accept=".png,.jpg,.jpeg,.webp,.svg"
                className="hidden"
                onChange={(e) => setNewImages(Array.from(e.target.files || []))}
              />
            </label>
            {newImages.length > 0 && (
              <p className="text-[11px] text-[#4D8985]">{newImages.length} new image(s) staged for upload.</p>
            )}
          </div>

          {/* Documents */}
          <div className="card-corporate space-y-4 p-5">
            <h2 className="section-heading-bar text-sm font-bold uppercase tracking-wide text-[#183153]">
              Product Documents (PDF)
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Technical Data Sheet (TDS)</label>
              {existingTds && !removeTds && (
                <div className="mb-2 flex items-center justify-between rounded bg-[#F5F7F9] px-2.5 py-1.5 text-[11px]">
                  <span className="truncate">{existingTds.filename || 'TDS.pdf'}</span>
                  <button type="button" onClick={() => setRemoveTds(true)} className="text-red-600 underline">
                    Remove
                  </button>
                </div>
              )}
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  setTdsFile(e.target.files?.[0] || null);
                  setRemoveTds(false);
                }}
                className="block w-full text-xs text-[#687583]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Safety Data Sheet (SDS)</label>
              {existingSds && !removeSds && (
                <div className="mb-2 flex items-center justify-between rounded bg-[#F5F7F9] px-2.5 py-1.5 text-[11px]">
                  <span className="truncate">{existingSds.filename || 'SDS.pdf'}</span>
                  <button type="button" onClick={() => setRemoveSds(true)} className="text-red-600 underline">
                    Remove
                  </button>
                </div>
              )}
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  setSdsFile(e.target.files?.[0] || null);
                  setRemoveSds(false);
                }}
                className="block w-full text-xs text-[#687583]"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default AdminProductFormPage;
