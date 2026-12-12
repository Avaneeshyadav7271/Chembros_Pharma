import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../../services/api.js';
import { formatDateTime, resolveAssetUrl } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import StockBadge from '../../components/common/StockBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';

const AdminInventoryPage = () => {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    in_stock: 0,
    low_stock: 0,
    out_of_stock: 0,
    availableStockQuantity: 0,
    lowStockThreshold: 5
  });
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [page, setPage] = useState(1);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/inventory', {
        params: {
          search: search.trim() || undefined,
          stockStatus: stockFilter || undefined,
          page,
          limit: 15
        }
      });
      setItems(data.items || []);
      setSummary(
        data.summary || {
          total: 0,
          in_stock: 0,
          low_stock: 0,
          out_of_stock: 0,
          availableStockQuantity: 0,
          lowStockThreshold: 5
        }
      );
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [search, stockFilter, page]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  return (
    <div className="space-y-5">
      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="card-corporate p-4">
          <p className="text-xs text-[#5B6270]">Total Products</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#1F2430]">{summary.total}</p>
        </div>
        <div className="card-corporate p-4">
          <p className="text-xs text-[#5B6270]">In-Stock Products</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#D7262E]">{summary.in_stock}</p>
        </div>
        <div className="card-corporate p-4">
          <p className="text-xs text-[#5B6270]">Low-Stock Products</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-600">{summary.low_stock}</p>
        </div>
        <div className="card-corporate p-4">
          <p className="text-xs text-[#5B6270]">Out-of-Stock Products</p>
          <p className="mt-1 font-display text-2xl font-bold text-red-600">{summary.out_of_stock}</p>
        </div>
        <div className="card-corporate p-4">
          <p className="text-xs text-[#5B6270]">Available Stock Quantity</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#D7262E]">
            {Number(summary.availableStockQuantity || 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Read-only Threshold & Policy Info */}
      <div className="card-corporate flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex w-full flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-0 w-full flex-1 sm:min-w-[200px] sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6270]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search SKU or product name..."
              className="input-corporate pl-9"
            />
          </div>
          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value);
              setPage(1);
            }}
            className="input-corporate w-full sm:w-44"
          >
            <option value="">All Stock States</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>

        <p className="text-xs text-[#5B6270]">
          Read-only view (Default threshold: {summary.lowStockThreshold}). Update quantities via{' '}
          <Link to="/admin/products" className="font-semibold text-[#D7262E] hover:underline">
            Product Management
          </Link>
          .
        </p>
      </div>

      {/* Inventory Table (Read-Only) */}
      <div className="card-corporate overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E7EC] bg-[#F4F5F7] text-[#5B6270]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Available Stock Quantity</th>
                  <th className="px-4 py-3 font-semibold">Low-Stock Threshold</th>
                  <th className="px-4 py-3 font-semibold">Stock Status</th>
                  <th className="px-4 py-3 font-semibold">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-10 text-center text-sm text-[#5B6270]">
                      No stock records found in database.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item._id} className="hover:bg-[#F4F5F7]/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded border border-[#E4E7EC] bg-[#F4F5F7] p-1">
                            {item.images?.[0]?.url ? (
                              <img
                                src={resolveAssetUrl(item.images[0].url)}
                                alt={item.translations?.en?.name}
                                className="max-h-full max-w-full object-contain"
                              />
                            ) : (
                              <span className="text-[10px] text-[#5B6270]">N/A</span>
                            )}
                          </div>
                          <span className="max-w-xs truncate font-semibold text-[#1F2430]">
                            {item.translations?.en?.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#D7262E]">{item.sku}</td>
                      <td className="px-4 py-3 font-bold text-[#1F2430]">{item.quantity}</td>
                      <td className="px-4 py-3 text-[#5B6270]">{item.minStockLevel}</td>
                      <td className="px-4 py-3">
                        <StockBadge status={item.stockStatus} />
                      </td>
                      <td className="px-4 py-3 text-[#5B6270]">{formatDateTime(item.updatedAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />
    </div>
  );
};

export default AdminInventoryPage;
