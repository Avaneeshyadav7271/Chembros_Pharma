import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Edit, FolderPlus, Layers, Trash2, Upload } from 'lucide-react';
import api from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { resolveAssetUrl } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import Modal from '../../components/common/Modal.jsx';

const emptyCatForm = () => ({
  slug: '',
  displayOrder: 0,
  isActive: true,
  translations: {
    en: { name: '', description: '' },
    fr: { name: '', description: '' },
    zh: { name: '', description: '' }
  }
});

const AdminCategoriesPage = () => {
  const { refreshSiteData } = useSite();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [form, setForm] = useState(emptyCatForm());
  const [langTab, setLangTab] = useState('en');
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Assign Products Modal
  const [assignTarget, setAssignTarget] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [assigning, setAssigning] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/categories');
      setCategories(data.categories || []);
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreateModal = () => {
    setEditingCat(null);
    setForm(emptyCatForm());
    setLangTab('en');
    setImageFile(null);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    setForm({
      slug: cat.slug || '',
      displayOrder: cat.displayOrder || 0,
      isActive: cat.isActive !== false,
      translations: {
        en: { name: cat.translations?.en?.name || '', description: cat.translations?.en?.description || '' },
        fr: { name: cat.translations?.fr?.name || '', description: cat.translations?.fr?.description || '' },
        zh: { name: cat.translations?.zh?.name || '', description: cat.translations?.zh?.description || '' }
      }
    });
    setLangTab('en');
    setImageFile(null);
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.translations.en.name.trim()) {
      return setFormError('English category name is required.');
    }

    setSaving(true);
    try {
      const payload = new FormData();
      if (form.slug.trim()) payload.append('slug', form.slug.trim());
      payload.append('displayOrder', String(form.displayOrder));
      payload.append('isActive', String(form.isActive));
      payload.append('translations', JSON.stringify(form.translations));
      if (imageFile) payload.append('image', imageFile);

      if (editingCat) {
        await api.put(`/admin/categories/${editingCat._id}`, payload);
        setFeedback(`Updated category "${form.translations.en.name}".`);
      } else {
        await api.post('/admin/categories', payload);
        setFeedback(`Created category "${form.translations.en.name}".`);
      }
      setModalOpen(false);
      await loadCategories();
      refreshSiteData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    try {
      await api.delete(`/admin/categories/${cat._id}`);
      setFeedback(`Deleted category "${cat.translations?.en?.name}".`);
      await loadCategories();
      refreshSiteData();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not delete category.');
    }
  };

  const openAssignModal = async (cat) => {
    setAssignTarget(cat);
    try {
      const { data } = await api.get('/admin/products', { params: { limit: 100 } });
      const list = data.products || [];
      setAllProducts(list);
      setSelectedProductIds(list.filter((p) => (p.category?._id || p.category) === cat._id).map((p) => p._id));
    } catch {
      setAllProducts([]);
    }
  };

  const handleAssignSubmit = async () => {
    if (!assignTarget || selectedProductIds.length === 0) return;
    setAssigning(true);
    try {
      const { data } = await api.post(`/admin/categories/${assignTarget._id}/assign-products`, {
        productIds: selectedProductIds
      });
      setFeedback(data.message);
      setAssignTarget(null);
      await loadCategories();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not assign products.');
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/admin/products" className="btn-outline text-xs">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Products</span>
          </Link>
          <p className="text-sm text-[#5B6270]">
            Manage multilingual product categories, imagery, display order, and product assignments.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-primary">
          <FolderPlus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      </div>

      {feedback && (
        <div className="rounded border border-[#D7262E]/40 bg-[#D7262E]/10 px-4 py-2.5 text-xs font-medium text-[#1F2430]">
          {feedback}
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat._id} className="card-corporate flex flex-col overflow-hidden">
              {cat.image?.url && (
                <div className="h-36 border-b border-[#E4E7EC] bg-[#F4F5F7]">
                  <img
                    src={resolveAssetUrl(cat.image.url)}
                    alt={cat.translations?.en?.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#1F2430]">{cat.translations?.en?.name}</h3>
                    <p className="text-[11px] text-[#5B6270]">Slug: {cat.slug}</p>
                  </div>
                  <span className="rounded bg-[#F4F5F7] px-2 py-0.5 text-xs font-semibold text-[#D7262E]">
                    {cat.productCount ?? 0} products
                  </span>
                </div>
                <p className="mt-2.5 flex-1 text-xs leading-relaxed text-[#5B6270]">
                  {cat.translations?.en?.description || 'No description provided.'}
                </p>
                <div className="mt-3 border-t border-[#E4E7EC] pt-3 text-[11px] text-[#5B6270]">
                  <p>FR: {cat.translations?.fr?.name}</p>
                  <p>ZH: {cat.translations?.zh?.name}</p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => openEditModal(cat)} className="btn-outline px-3 py-1.5 text-xs">
                    <Edit className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openAssignModal(cat)}
                    className="btn-outline px-3 py-1.5 text-xs"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Assign Products</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    className="ml-auto rounded border border-[#E4E7EC] p-1.5 text-red-600 hover:bg-red-50"
                    title="Delete category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'Add Category'}
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          {formError && (
            <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">{formError}</div>
          )}

          <div className="flex border-b border-[#E4E7EC]">
            {['en', 'fr', 'zh'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLangTab(code)}
                className={`px-4 py-2 text-xs font-semibold uppercase ${
                  langTab === code
                    ? 'border-b-2 border-[#1F2430] text-[#1F2430]'
                    : 'text-[#5B6270] hover:text-[#1F2430]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
              Category Name ({langTab.toUpperCase()}) {langTab === 'en' ? '*' : ''}
            </label>
            <input
              type="text"
              required={langTab === 'en'}
              value={form.translations[langTab].name}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  translations: {
                    ...prev.translations,
                    [langTab]: { ...prev.translations[langTab], name: e.target.value }
                  }
                }))
              }
              className="input-corporate"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#1F2430]">
              Description ({langTab.toUpperCase()})
            </label>
            <textarea
              rows="3"
              value={form.translations[langTab].description}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  translations: {
                    ...prev.translations,
                    [langTab]: { ...prev.translations[langTab], description: e.target.value }
                  }
                }))
              }
              className="input-corporate"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#1F2430]">URL Slug</label>
              <input
                type="text"
                value={form.slug}
                placeholder="auto-generated"
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="input-corporate"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#1F2430]">Display Order</label>
              <input
                type="number"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                className="input-corporate"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#1F2430]">Category Image</label>
            <label className="btn-outline cursor-pointer text-xs">
              <Upload className="h-3.5 w-3.5" />
              <span>{imageFile ? imageFile.name : 'Upload Image'}</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#1F2430]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            <span>Active on public website</span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Products Modal */}
      <Modal
        isOpen={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title={`Assign Products to "${assignTarget?.translations?.en?.name || ''}"`}
      >
        <div className="max-h-72 space-y-2 overflow-y-auto">
          {allProducts.map((p) => {
            const checked = selectedProductIds.includes(p._id);
            return (
              <label
                key={p._id}
                className="flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded border border-[#E4E7EC] px-3 py-2 text-xs hover:bg-[#F4F5F7]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setSelectedProductIds((prev) =>
                        checked ? prev.filter((id) => id !== p._id) : [...prev, p._id]
                      )
                    }
                  />
                  <span className="shrink-0 font-semibold text-[#1F2430]">{p.sku}</span>
                  <span className="truncate text-[#1F2430]">{p.translations?.en?.name}</span>
                </span>
                <span className="shrink-0 text-[11px] text-[#5B6270]">{p.category?.translations?.en?.name}</span>
              </label>
            );
          })}
        </div>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={() => setAssignTarget(null)} className="btn-outline">
            Cancel
          </button>
          <button
            type="button"
            disabled={assigning || selectedProductIds.length === 0}
            onClick={handleAssignSubmit}
            className="btn-primary"
          >
            {assigning ? 'Assigning...' : `Assign ${selectedProductIds.length} Product(s)`}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminCategoriesPage;
