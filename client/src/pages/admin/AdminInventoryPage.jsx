import React, { useEffect, useState, useCallback } from 'react';
import { History, Minus, Plus, Search, Sliders } from 'lucide-react';
import api from '../../services/api.js';
import { formatDateTime, resolveAssetUrl } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import StockBadge from '../../components/common/StockBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Modal from '../../components/common/Modal.jsx';

const AdminInventoryPage = () => {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ total: 0, in_stock: 0, low_stock: 0, out_of_stock: 0 });
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState('');

  // Adjust Modal
  const [selectedItem, setSelectedItem] = useState(null);
  const [actionType, setActionType] = useState('set');
  const [amount, setAmount] = useState(0);
  const [minStockLevel, setMinStockLevel] = useState(5);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  // History Modal
  const [historyItem, setHistoryItem] = useState(null);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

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
      setSummary(data.summary || { total: 0, in_stock: 0, low_stock: 0, out_of_stock: 0 });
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

  const openAdjustModal = (item) => {
    setSelectedItem(item);
    setActionType('set');
    setAmount(item.quantity);
    setMinStockLevel(item.minStockLevel);
    setReason('');
  };

  const handleQuickAdjust = async (item, delta) => {
    try {
      await api.patch(`/admin/inventory/${item._id}`, {
        actionType: delta > 0 ? 'increase' : 'decrease',
        amount: Math.abs(delta),
        reason: `Quick ${delta > 0 ? '+1' : '-1'} stock adjustment`
      });
      setFeedback(`Updated stock for ${item.sku}.`);
      loadInventory();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Stock adjustment failed.');
    }
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setSaving(true);
    try {
      await api.patch(`/admin/inventory/${selectedItem._id}`, {
        actionType,
        amount: Number(amount),
        minStockLevel: Number(minStockLevel),
        reason: reason.trim()
      });
      setFeedback(`Inventory updated for ${selectedItem.sku}.`);
      setSelectedItem(null);
      loadInventory();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not update inventory.');
    } finally {
      setSaving(false);
    }
  };

  const openHistoryModal = async (item = null) => {
    setHistoryItem(item || { _id: '', sku: 'All Products' });
    setLogsLoading(true);
    try {
      const { data } = await api.get('/admin/inventory/logs', {
        params: { productId: item?._id || undefined, limit: 30 }
      });
      setLogs(data.logs || []);
    } catch {
      setLogs([]);
    } finally {
      setLogsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-corporate p-4">
          <p className="text-xs text-[#687583]">Total Tracked SKUs</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#183153]">{summary.total}</p>
        </div>
        <div className="card-corporate p-4">
          <p className="text-xs text-[#687583]">In Stock</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#4D8985]">{summary.in_stock}</p>
        </div>
        <div className="card-corporate p-4">
          <p className="text-xs text-[#687583]">Low Stock</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-600">{summary.low_stock}</p>
        </div>
        <div className="card-corporate p-4">
          <p className="text-xs text-[#687583]">Out of Stock</p>
          <p className="mt-1 font-display text-2xl font-bold text-red-600">{summary.out_of_stock}</p>
        </div>
      </div>

      {feedback && (
        <div className="rounded border border-[#4D8985]/40 bg-[#4D8985]/10 px-4 py-2.5 text-xs font-medium text-[#183153]">
          {feedback}
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="card-corporate flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex w-full flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-0 w-full flex-1 sm:min-w-[200px] sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687583]" />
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

        <button type="button" onClick={() => openHistoryModal(null)} className="btn-outline text-xs">
          <History className="h-3.5 w-3.5" />
          <span>Full Stock History</span>
        </button>
      </div>

      {/* Inventory Table */}
      <div className="card-corporate overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E3E8ED] bg-[#F5F7F9] text-[#687583]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Available Qty</th>
                  <th className="px-4 py-3 font-semibold">Min Stock</th>
                  <th className="px-4 py-3 font-semibold">Stock Status</th>
                  <th className="px-4 py-3 font-semibold">Last Updated</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8ED]">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-[#F5F7F9]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded border border-[#E3E8ED] bg-[#F5F7F9] p-1">
                          {item.images?.[0]?.url ? (
                            <img
                              src={resolveAssetUrl(item.images[0].url)}
                              alt={item.translations?.en?.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <span className="text-[10px] text-[#687583]">N/A</span>
                          )}
                        </div>
                        <span className="max-w-xs truncate font-semibold text-[#183153]">
                          {item.translations?.en?.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#315B85]">{item.sku}</td>
                    <td className="px-4 py-3 font-bold text-[#183153]">{item.quantity}</td>
                    <td className="px-4 py-3 text-[#687583]">{item.minStockLevel}</td>
                    <td className="px-4 py-3">
                      <StockBadge status={item.stockStatus} />
                    </td>
                    <td className="px-4 py-3 text-[#687583]">{formatDateTime(item.updatedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={item.quantity <= 0}
                          onClick={() => handleQuickAdjust(item, -1)}
                          title="Decrease stock by 1"
                          className="rounded border border-[#E3E8ED] p-1.5 text-[#303B46] hover:border-[#315B85] disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdjust(item, 1)}
                          title="Increase stock by 1"
                          className="rounded border border-[#E3E8ED] p-1.5 text-[#303B46] hover:border-[#315B85]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openAdjustModal(item)}
                          title="Adjust stock or minimum threshold"
                          className="rounded border border-[#E3E8ED] px-2 py-1 text-[11px] font-medium text-[#183153] hover:border-[#315B85]"
                        >
                          <Sliders className="inline h-3 w-3 mr-1" />
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => openHistoryModal(item)}
                          title="Stock History"
                          className="rounded border border-[#E3E8ED] p-1.5 text-[#687583] hover:border-[#315B85] hover:text-[#183153]"
                        >
                          <History className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />

      {/* Adjust Stock Modal */}
      <Modal
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={`Update Inventory: ${selectedItem?.sku || ''}`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4">
          <div className="rounded bg-[#F5F7F9] p-3 text-xs">
            <p className="font-semibold text-[#183153]">{selectedItem?.translations?.en?.name}</p>
            <p className="mt-1 text-[#687583]">
              Current Qty: <strong>{selectedItem?.quantity}</strong> | Min Threshold:{' '}
              <strong>{selectedItem?.minStockLevel}</strong>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183153]">Action</label>
              <select
                value={actionType}
                onChange={(e) => {
                  setActionType(e.target.value);
                  if (e.target.value === 'set') setAmount(selectedItem?.quantity ?? 0);
                  else setAmount(1);
                }}
                className="input-corporate"
              >
                <option value="set">Set Exact Quantity</option>
                <option value="increase">Increase Stock (+)</option>
                <option value="decrease">Decrease Stock (-)</option>
                <option value="threshold_update">Update Min Threshold Only</option>
              </select>
            </div>

            {actionType !== 'threshold_update' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">
                  {actionType === 'set' ? 'New Quantity' : 'Adjustment Amount'}
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-corporate"
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Minimum Stock Threshold</label>
            <input
              type="number"
              min="0"
              required
              value={minStockLevel}
              onChange={(e) => setMinStockLevel(e.target.value)}
              className="input-corporate"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Reason / Batch Note</label>
            <input
              type="text"
              placeholder="e.g., New synthesis batch received, sample dispatch..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="input-corporate"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setSelectedItem(null)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Updating...' : 'Save Stock Update'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Stock History Modal */}
      <Modal
        isOpen={Boolean(historyItem)}
        onClose={() => setHistoryItem(null)}
        title={`Inventory Change Log — ${historyItem?.sku || ''}`}
        maxWidth="max-w-3xl"
      >
        {logsLoading ? (
          <LoadingSpinner />
        ) : logs.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#687583]">No inventory log entries recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E3E8ED] bg-[#F5F7F9] text-[#687583]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Date</th>
                  <th className="px-3 py-2 font-semibold">SKU</th>
                  <th className="px-3 py-2 font-semibold">Action</th>
                  <th className="px-3 py-2 font-semibold">Qty Change</th>
                  <th className="px-3 py-2 font-semibold">Status After</th>
                  <th className="px-3 py-2 font-semibold">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8ED]">
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td className="px-3 py-2 whitespace-nowrap text-[#687583]">{formatDateTime(log.createdAt)}</td>
                    <td className="px-3 py-2 font-semibold text-[#315B85]">{log.sku}</td>
                    <td className="px-3 py-2 uppercase">{log.actionType}</td>
                    <td className="px-3 py-2">
                      {log.previousQuantity} &rarr; <strong>{log.newQuantity}</strong>
                    </td>
                    <td className="px-3 py-2">
                      <StockBadge status={log.stockStatusAfter} />
                    </td>
                    <td className="px-3 py-2 text-[#687583]">{log.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminInventoryPage;
