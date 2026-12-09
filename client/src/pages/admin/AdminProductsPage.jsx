import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Edit, ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import api from '../../services/api.js';
import { resolveAssetUrl } from '../../utils/formatters.js';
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
        <p className="text-sm text-[#687583]">
          Manage pharmaceutical catalog products, multilingual specifications, documents, and publication state.
        </p>
        <Link to="/admin/products/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </Link>
      </div>

      {feedback && (
        <div className="rounded border border-[#4D8985]/40 bg-[#4D8985]/10 px-4 py-2.5 text-xs font-medium text-[#183153]">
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
              <thead className="border-b border-[#E3E8ED] bg-[#F5F7F9] text-[#687583]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">SKU / CAS</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Publication</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8ED]">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-10 text-center text-sm text-[#687583]">
                      No products matched your filters.
                    </td>
                  </tr>
                ) : (
                  products.map((prod) => (
                    <tr key={prod._id} className="hover:bg-[#F5F7F9]/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded border border-[#E3E8ED] bg-[#F5F7F9] p-1">
                            {prod.images?.[0]?.url ? (
                              <img
                                src={resolveAssetUrl(prod.images[0].url)}
                                alt={prod.translations?.en?.name}
                                className="max-h-full max-w-full object-contain"
                              />
                            ) : (
                              <span className="text-[10px] text-[#687583]">N/A</span>
                            )}
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-semibold text-[#183153]">{prod.translations?.en?.name}</p>
                            <p className="truncate text-[11px] text-[#687583]">{prod.molecularFormula || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#315B85]">{prod.sku}</p>
                        <p className="text-[11px] text-[#687583]">{prod.casNumber || '—'}</p>
                      </td>
                      <td className="px-4 py-3 text-[#303B46]">{prod.category?.translations?.en?.name || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <StockBadge status={prod.stockStatus} />
                          <p className="text-[11px] text-[#687583]">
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
                              ? 'border-[#4D8985]/40 bg-[#4D8985]/10 text-[#336662]'
                              : prod.status === 'draft'
                              ? 'border-[#E3E8ED] bg-[#F5F7F9] text-[#687583]'
                              : 'border-red-200 bg-red-50 text-red-700'
                          }`}
                        >
                          {prod.status}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {prod.status === 'active' && (
                            <Link
                              to={`/products/${prod.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              title="View on Public Site"
                              className="rounded border border-[#E3E8ED] p-1.5 text-[#687583] hover:border-[#315B85] hover:text-[#315B85]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          )}
                          <Link
                            to={`/admin/products/edit/${prod._id}`}
                            title="Edit Product"
                            className="rounded border border-[#E3E8ED] p-1.5 text-[#183153] hover:border-[#315B85] hover:text-[#315B85]"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(prod)}
                            title="Delete Product"
                            className="rounded border border-[#E3E8ED] p-1.5 text-red-600 hover:border-red-400 hover:bg-red-50"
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

      <Modal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Confirm Product Deletion" maxWidth="max-w-md">
        <p className="text-sm text-[#303B46]">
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
