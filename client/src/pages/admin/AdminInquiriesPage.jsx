import React, { useEffect, useState, useCallback } from 'react';
import { Download, Eye, Search, Trash2 } from 'lucide-react';
import api from '../../services/api.js';
import { formatDateTime, resolveAssetUrl } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Modal from '../../components/common/Modal.jsx';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New', badge: 'bg-[#4D8985]/15 text-[#336662] border-[#4D8985]/40' },
  { value: 'in_progress', label: 'In Progress', badge: 'bg-blue-50 text-[#315B85] border-blue-200' },
  { value: 'responded', label: 'Responded', badge: 'bg-slate-100 text-[#183153] border-slate-300' },
  { value: 'completed', label: 'Completed', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { value: 'rejected', label: 'Rejected', badge: 'bg-red-50 text-red-700 border-red-200' }
];

const getStatusBadge = (val) => STATUS_OPTIONS.find((s) => s.value === val) || STATUS_OPTIONS[0];

const AdminInquiriesPage = () => {
  const [inquiries, setInquiries] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [statusInput, setStatusInput] = useState('new');
  const [noteInput, setNoteInput] = useState('');
  const [saving, setSaving] = useState(false);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/inquiries', {
        params: {
          search: search.trim() || undefined,
          type: typeFilter || undefined,
          status: statusFilter || undefined,
          page,
          limit: 15
        }
      });
      setInquiries(data.inquiries || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch {
      setInquiries([]);
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, statusFilter, page]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const openDetailModal = (inq) => {
    setSelected(inq);
    setStatusInput(inq.status);
    setNoteInput('');
  };

  const handleUpdateInquiry = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const { data } = await api.patch(`/admin/inquiries/${selected._id}`, {
        status: statusInput,
        internalNote: noteInput.trim() || undefined
      });
      setSelected(data.inquiry);
      setNoteInput('');
      loadInquiries();
    } catch {
      // handled cleanly
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/inquiries/${id}`);
      if (selected?._id === id) setSelected(null);
      loadInquiries();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="card-corporate grid gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687583]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by reference #, name, company, email, or product..."
            className="input-corporate pl-9"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="input-corporate md:col-span-3"
        >
          <option value="">All Types</option>
          <option value="quote">Quote Requests</option>
          <option value="contact">Contact Inquiries</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-corporate md:col-span-3"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Inquiries Table */}
      <div className="card-corporate overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E3E8ED] bg-[#F5F7F9] text-[#687583]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reference</th>
                  <th className="px-4 py-3 font-semibold">Contact & Company</th>
                  <th className="px-4 py-3 font-semibold">Type / Target</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Received</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8ED]">
                {inquiries.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-10 text-center text-sm text-[#687583]">
                      No inquiries found.
                    </td>
                  </tr>
                ) : (
                  inquiries.map((inq) => {
                    const badge = getStatusBadge(inq.status);
                    return (
                      <tr key={inq._id} className="hover:bg-[#F5F7F9]/60">
                        <td className="px-4 py-3 font-semibold text-[#315B85]">{inq.inquiryNumber}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#183153]">{inq.fullName}</p>
                          <p className="text-[11px] text-[#687583]">
                            {inq.companyName ? `${inq.companyName} • ` : ''}
                            {inq.email}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block rounded bg-[#F5F7F9] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#183153]">
                            {inq.type}
                          </span>
                          <p className="mt-1 max-w-xs truncate text-[#303B46]">
                            {inq.productName || inq.subject || 'General Inquiry'}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-semibold ${badge.badge}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#687583]">{formatDateTime(inq.createdAt)}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openDetailModal(inq)}
                              className="btn-outline px-2.5 py-1 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Manage</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(inq._id)}
                              className="rounded border border-[#E3E8ED] p-1.5 text-red-600 hover:bg-red-50"
                              title="Delete Inquiry"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />

      {/* Detail & Status Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Inquiry ${selected?.inquiryNumber || ''}`}
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-4 rounded border border-[#E3E8ED] bg-[#F5F7F9] p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#687583]">Customer Name</p>
                <p className="font-semibold text-[#183153]">{selected.fullName}</p>
              </div>
              <div>
                <p className="text-xs text-[#687583]">Company</p>
                <p className="font-semibold text-[#183153]">{selected.companyName || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-[#687583]">Business Email</p>
                <a href={`mailto:${selected.email}`} className="font-medium text-[#315B85] hover:underline">
                  {selected.email}
                </a>
              </div>
              <div>
                <p className="text-xs text-[#687583]">Phone</p>
                <p className="text-[#303B46]">{selected.phone || '—'}</p>
              </div>
              {selected.productName && (
                <div>
                  <p className="text-xs text-[#687583]">Product / Service</p>
                  <p className="font-semibold text-[#183153]">{selected.productName}</p>
                </div>
              )}
              {selected.requiredQuantity && (
                <div>
                  <p className="text-xs text-[#687583]">Required Quantity</p>
                  <p className="font-semibold text-[#183153]">{selected.requiredQuantity}</p>
                </div>
              )}
            </div>

            {selected.subject && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#687583]">Subject</p>
                <p className="mt-1 font-medium text-[#183153]">{selected.subject}</p>
              </div>
            )}

            {selected.projectRequirements && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#687583]">Project Requirements</p>
                <p className="mt-1 whitespace-pre-line rounded border border-[#E3E8ED] p-3 text-xs leading-relaxed">
                  {selected.projectRequirements}
                </p>
              </div>
            )}

            {selected.message && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#687583]">Message</p>
                <p className="mt-1 whitespace-pre-line rounded border border-[#E3E8ED] p-3 text-xs leading-relaxed">
                  {selected.message}
                </p>
              </div>
            )}

            {selected.attachment?.url && (
              <div>
                <a
                  href={resolveAssetUrl(selected.attachment.url)}
                  download={selected.attachment.filename || 'attachment'}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Attachment ({selected.attachment.filename || 'File'})</span>
                </a>
              </div>
            )}

            {/* Update Status & Add Internal Note */}
            <form onSubmit={handleUpdateInquiry} className="space-y-3 border-t border-[#E3E8ED] pt-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#183153]">Update Status</label>
                  <select
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                    className="input-corporate"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Add Internal Note</label>
                <textarea
                  rows="2"
                  placeholder="Record quotation sent, feasibility feedback, or follow-up details..."
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  className="input-corporate"
                />
              </div>
              <button type="submit" disabled={saving} className="btn-primary text-xs">
                {saving ? 'Updating...' : 'Save Update'}
              </button>
            </form>

            {/* Internal Notes History */}
            {selected.internalNotes?.length > 0 && (
              <div className="border-t border-[#E3E8ED] pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#183153]">Internal Notes</p>
                <div className="space-y-2">
                  {selected.internalNotes.map((n, idx) => (
                    <div key={n._id || idx} className="rounded border border-[#E3E8ED] bg-[#F5F7F9] p-3 text-xs">
                      <p className="text-[#303B46]">{n.note}</p>
                      <p className="mt-1 text-[11px] text-[#687583]">
                        {n.authorName} • {formatDateTime(n.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminInquiriesPage;
