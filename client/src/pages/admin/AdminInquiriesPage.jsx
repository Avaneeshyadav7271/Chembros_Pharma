import React, { useEffect, useState, useCallback } from 'react';
import { Download, Eye, Search, Trash2 } from 'lucide-react';
import api from '../../services/api.js';
import { formatDateTime, resolveAssetUrl } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Modal from '../../components/common/Modal.jsx';

const AdminInquiriesPage = () => {
  const [inquiries, setInquiries] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/inquiries', {
        params: {
          search: search.trim() || undefined,
          type: typeFilter || undefined,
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
  }, [search, typeFilter, page]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const openDetailModal = async (inq) => {
    setSelected(inq);
    try {
      const { data } = await api.get(`/admin/inquiries/${inq._id}`);
      if (data.inquiry) setSelected(data.inquiry);
    } catch {
      // keep summary snapshot
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/inquiries/${deleteTarget._id}`);
      if (selected?._id === deleteTarget._id) setSelected(null);
      setFeedback(`Deleted inquiry ${deleteTarget.inquiryNumber}.`);
      setDeleteTarget(null);
      loadInquiries();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Could not delete inquiry.');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      {feedback && (
        <div className="rounded border border-[#D7262E]/40 bg-[#D7262E]/10 px-4 py-2.5 text-xs font-medium text-[#1F2430]">
          {feedback}
        </div>
      )}

      {/* Filter Bar */}
      <div className="card-corporate grid gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-8">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6270]" />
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
          className="input-corporate md:col-span-4"
        >
          <option value="">All Inquiry Types</option>
          <option value="quote">Quote Requests</option>
          <option value="contact">Contact Inquiries</option>
        </select>
      </div>

      {/* Inquiries Table */}
      <div className="card-corporate overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E7EC] bg-[#F4F5F7] text-[#5B6270]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reference</th>
                  <th className="px-4 py-3 font-semibold">Contact & Company</th>
                  <th className="px-4 py-3 font-semibold">Type / Target</th>
                  <th className="px-4 py-3 font-semibold">Received</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {inquiries.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-4 py-10 text-center text-sm text-[#5B6270]">
                      No inquiries found.
                    </td>
                  </tr>
                ) : (
                  inquiries.map((inq) => (
                    <tr key={inq._id} className="hover:bg-[#F4F5F7]/60">
                      <td className="px-4 py-3 font-semibold text-[#D7262E]">{inq.inquiryNumber}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#1F2430]">{inq.fullName}</p>
                        <p className="text-[11px] text-[#5B6270]">
                          {inq.companyName ? `${inq.companyName} • ` : ''}
                          {inq.email}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-block rounded bg-[#F4F5F7] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#1F2430]">
                          {inq.type}
                        </span>
                        <p className="mt-1 max-w-xs truncate text-[#1F2430]">
                          {inq.productName || inq.subject || 'General Inquiry'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[#5B6270]">{formatDateTime(inq.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetailModal(inq)}
                            className="btn-outline px-2.5 py-1 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(inq)}
                            className="rounded border border-[#E4E7EC] p-1.5 text-red-600 hover:bg-red-50"
                            title="Delete Inquiry"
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

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />

      {/* Read-Only Detail Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Inquiry ${selected?.inquiryNumber || ''}`}
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-4 rounded border border-[#E4E7EC] bg-[#F4F5F7] p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#5B6270]">Customer Name</p>
                <p className="font-semibold text-[#1F2430]">{selected.fullName}</p>
              </div>
              <div>
                <p className="text-xs text-[#5B6270]">Company</p>
                <p className="font-semibold text-[#1F2430]">{selected.companyName || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-[#5B6270]">Business Email</p>
                <a href={`mailto:${selected.email}`} className="font-medium text-[#D7262E] hover:underline">
                  {selected.email}
                </a>
              </div>
              <div>
                <p className="text-xs text-[#5B6270]">Phone</p>
                <p className="text-[#1F2430]">{selected.phone || '—'}</p>
              </div>
              {selected.productName && (
                <div>
                  <p className="text-xs text-[#5B6270]">Product / Service</p>
                  <p className="font-semibold text-[#1F2430]">{selected.productName}</p>
                </div>
              )}
              {selected.requiredQuantity && (
                <div>
                  <p className="text-xs text-[#5B6270]">Required Quantity</p>
                  <p className="font-semibold text-[#1F2430]">{selected.requiredQuantity}</p>
                </div>
              )}
            </div>

            {selected.subject && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#5B6270]">Subject</p>
                <p className="mt-1 font-medium text-[#1F2430]">{selected.subject}</p>
              </div>
            )}

            {selected.projectRequirements && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#5B6270]">Project Requirements</p>
                <p className="mt-1 whitespace-pre-line rounded border border-[#E4E7EC] p-3 text-xs leading-relaxed">
                  {selected.projectRequirements}
                </p>
              </div>
            )}

            {selected.message && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#5B6270]">Message</p>
                <p className="mt-1 whitespace-pre-line rounded border border-[#E4E7EC] p-3 text-xs leading-relaxed">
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
                  rel="noopener noreferrer"
                  className="btn-outline text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Attachment ({selected.attachment.filename || 'File'})</span>
                </a>
              </div>
            )}

            <div className="flex justify-end border-t border-[#E4E7EC] pt-4">
              <button
                type="button"
                onClick={() => setDeleteTarget(selected)}
                className="inline-flex items-center gap-1.5 rounded border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Inquiry</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Confirm Inquiry Deletion" maxWidth="max-w-md">
        <p className="text-sm text-[#1F2430]">
          Are you sure you want to permanently delete inquiry <strong>{deleteTarget?.inquiryNumber}</strong> from{' '}
          <strong>{deleteTarget?.fullName}</strong>?
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={() => setDeleteTarget(null)} className="btn-outline">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete Inquiry
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminInquiriesPage;
