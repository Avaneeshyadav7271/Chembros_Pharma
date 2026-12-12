import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Edit, ExternalLink, Eye, FolderTree, Plus, Search, Trash2 } from 'lucide-react';
import api from '../../services/api.js';
import { formatDateTime, resolveAssetUrl } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import StockBadge from '../../components/common/StockBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Modal from '../../components/common/Modal.jsx';

const AdminProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const stockStatus = searchParams.get('stockStatus') || '';
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    api
      .get('/admin/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/products', {
        params: {
          search: search || undefined,
          category: category || undefined,
          status: status || undefined,
          stockStatus: stockStatus || undefined,
          page,
          limit: 12
        }
      });
      setProducts(data.products || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, status, stockStatus, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const handleToggleStatus = async (product) => {
    const nextStatus = product.status === 'active' ? 'draft' : 'active';
    try {
      await api.patch(`/admin/products/${product._id}/status`, { status: nextStatus });
      setProducts((prev) => prev.map((p) => (p._id === product._id ? { ...p, status: nextStatus } : p)));
      setFeedback(`Updated ${product.sku} to ${nextStatus}.`);
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not update status.');
    }
  };

  const handleOpenDetails = async (prod) => {
    setViewTarget(prod);
    try {
      const { data } = await api.get(`/admin/products/${prod._id}`);
      if (data.product) setViewTarget(data.product);
    } catch {
      // keep row snapshot if detail reload fails
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/products/${deleteTarget._id}`);
      setDeleteTarget(null);
      setFeedback(`Deleted product ${deleteTarget.sku}.`);
      loadProducts();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Delete failed.');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#5B6270]">
          Manage pharmaceutical catalog products, categories, multilingual specifications, prices, and stock quantities.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/categories" className="btn-outline">
            <FolderTree className="h-4 w-4" />
            <span>Manage Categories</span>
          </Link>
          <Link to="/admin/products/new" className="btn-primary">
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {feedback && (
        <div className="rounded border border-[#D7262E]/40 bg-[#D7262E]/10 px-4 py-2.5 text-xs font-medium text-[#1F2430]">
          {feedback}
        </div>
      )}

      {/* Filters */}
      <div className="card-corporate grid gap-3 p-4 md:grid-cols-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam('search', searchInput.trim());
          }}
          className="flex md:col-span-5"
        >
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by product name, SKU, or CAS..."
            className="input-corporate rounded-r-none border-r-0"
          />
          <button type="submit" className="btn-primary rounded-l-none px-4">
            <Search className="h-4 w-4" />
          </button>
        </form>

        <select
          value={category}
          onChange={(e) => updateParam('category', e.target.value)}
          className="input-corporate md:col-span-3"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.translations?.en?.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => updateParam('status', e.target.value)}
          className="input-corporate md:col-span-2"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>

        <select
          value={stockStatus}
          onChange={(e) => updateParam('stockStatus', e.target.value)}
          className="input-corporate md:col-span-2"
        >
          <option value="">All Stock</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {/* Table */}
      <div className="card-corporate overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E7EC] bg-[#F4F5F7] text-[#5B6270]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">SKU / CAS</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Publication</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-10 text-center text-sm text-[#5B6270]">
                      No products matched your filters.
                    </td>
                  </tr>
                ) : (
                  products.map((prod) => (
                    <tr key={prod._id} className="hover:bg-[#F4F5F7]/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded border border-[#E4E7EC] bg-[#F4F5F7] p-1">
                            {prod.images?.[0]?.url ? (
                              <img
                                src={resolveAssetUrl(prod.images[0].url)}
                                alt={prod.translations?.en?.name}
                                className="max-h-full max-w-full object-contain"
                              />
                            ) : (
                              <span className="text-[10px] text-[#5B6270]">N/A</span>
                            )}
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-semibold text-[#1F2430]">{prod.translations?.en?.name}</p>
                            <p className="truncate text-[11px] text-[#5B6270]">{prod.molecularFormula || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#D7262E]">{prod.sku}</p>
                        <p className="text-[11px] text-[#5B6270]">{prod.casNumber || '—'}</p>
                      </td>
                      <td className="px-4 py-3 text-[#1F2430]">{prod.category?.translations?.en?.name || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <StockBadge status={prod.stockStatus} />
                          <p className="text-[11px] text-[#5B6270]">
                            Qty: {prod.quantity} (Min: {prod.minStockLevel})
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(prod)}
                          className={`rounded border px-2.5 py-1 text-[11px] font-semibold uppercase ${
                            prod.status === 'active'
                              ? 'border-[#D7262E]/40 bg-[#D7262E]/10 text-[#336662]'
                              : prod.status === 'draft'
                              ? 'border-[#E4E7EC] bg-[#F4F5F7] text-[#5B6270]'
                              : 'border-red-200 bg-red-50 text-red-700'
                          }`}
                        >
                          {prod.status}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenDetails(prod)}
                            title="View Product Details"
                            className="rounded border border-[#E4E7EC] p-1.5 text-[#1F2430] hover:border-[#D7262E] hover:text-[#D7262E]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          {prod.status === 'active' && (
                            <Link
                              to={`/products/${prod.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="View on Public Site"
                              className="rounded border border-[#E4E7EC] p-1.5 text-[#5B6270] hover:border-[#D7262E] hover:text-[#D7262E]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          )}
                          <Link
                            to={`/admin/products/edit/${prod._id}`}
                            title="Edit Product"
                            className="rounded border border-[#E4E7EC] p-1.5 text-[#1F2430] hover:border-[#D7262E] hover:text-[#D7262E]"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(prod)}
                            title="Delete Product"
                            className="rounded border border-[#E4E7EC] p-1.5 text-red-600 hover:border-red-400 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        onPageChange={(nextPage) => updateParam('page', String(nextPage))}
      />

      {/* Read-Only Product Detail Modal */}
      <Modal
        isOpen={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={`Product Details — ${viewTarget?.sku || ''}`}
        maxWidth="max-w-3xl"
      >
        {viewTarget && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <StockBadge status={viewTarget.stockStatus} />
                <span className="rounded border border-[#E4E7EC] bg-[#F4F5F7] px-2 py-0.5 font-semibold uppercase text-[#1F2430]">
                  {viewTarget.status}
                </span>
                <span className="text-[#5B6270]">
                  Category: <strong className="text-[#1F2430]">{viewTarget.category?.translations?.en?.name || '—'}</strong>
                </span>
              </div>
              <Link to={`/admin/products/edit/${viewTarget._id}`} className="btn-outline px-3 py-1 text-xs">
                <Edit className="h-3.5 w-3.5" />
                <span>Edit Product</span>
              </Link>
            </div>

            {viewTarget.images?.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {viewTarget.images.map((img, i) => (
                  <div key={img.url + i} className="flex h-24 items-center justify-center rounded border border-[#E4E7EC] bg-[#F4F5F7] p-2">
                    <img src={resolveAssetUrl(img.url)} alt={viewTarget.translations?.en?.name} className="max-h-full max-w-full object-contain" />
                  </div>
                ))}
              </div>
            )}

            <div>
              <h4 className="text-sm font-bold text-[#1F2430]">{viewTarget.translations?.en?.name}</h4>
              {viewTarget.translations?.en?.shortDescription && (
                <p className="mt-1 text-[#5B6270]">{viewTarget.translations.en.shortDescription}</p>
              )}
              {viewTarget.translations?.en?.description && (
                <p className="mt-2 whitespace-pre-line rounded border border-[#E4E7EC] bg-[#F4F5F7] p-3 text-[#1F2430]">
                  {viewTarget.translations.en.description}
                </p>
              )}
            </div>

            <div className="grid gap-3 rounded border border-[#E4E7EC] bg-[#F4F5F7] p-4 sm:grid-cols-2">
              <div>
                <span className="text-[#5B6270]">SKU:</span>{' '}
                <strong className="text-[#1F2430]">{viewTarget.sku}</strong>
              </div>
              <div>
                <span className="text-[#5B6270]">CAS Number:</span>{' '}
                <strong className="text-[#1F2430]">{viewTarget.casNumber || '—'}</strong>
              </div>
              <div>
                <span className="text-[#5B6270]">Molecular Formula:</span>{' '}
                <strong className="text-[#1F2430]">{viewTarget.molecularFormula || '—'}</strong>
              </div>
              <div>
                <span className="text-[#5B6270]">Molecular Weight:</span>{' '}
                <strong className="text-[#1F2430]">{viewTarget.molecularWeight || '—'}</strong>
              </div>
              <div>
                <span className="text-[#5B6270]">Purity:</span>{' '}
                <strong className="text-[#1F2430]">{viewTarget.purity || '—'}</strong>
              </div>
              <div>
                <span className="text-[#5B6270]">Available Stock:</span>{' '}
                <strong className="text-[#1F2430]">
                  {viewTarget.quantity} (Threshold: {viewTarget.minStockLevel})
                </strong>
              </div>
              <div>
                <span className="text-[#5B6270]">Reference Price:</span>{' '}
                <strong className="text-[#1F2430]">
                  {viewTarget.price !== null && viewTarget.price !== undefined
                    ? `${viewTarget.currency || 'USD'} ${Number(viewTarget.price).toLocaleString()} (${viewTarget.showPrice ? 'Visible' : 'Hidden'})`
                    : 'Not set'}
                </strong>
              </div>
              <div>
                <span className="text-[#5B6270]">Updated:</span>{' '}
                <strong className="text-[#1F2430]">{formatDateTime(viewTarget.updatedAt)}</strong>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Confirm Product Deletion" maxWidth="max-w-md">
        <p className="text-sm text-[#1F2430]">
          Are you sure you want to delete <strong>{deleteTarget?.translations?.en?.name}</strong> ({deleteTarget?.sku})?
          This action removes the product and its stored assets permanently.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={() => setDeleteTarget(null)} className="btn-outline">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete Product
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminProductsPage;
