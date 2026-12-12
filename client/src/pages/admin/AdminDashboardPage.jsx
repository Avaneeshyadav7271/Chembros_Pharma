import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArchiveX,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Inbox,
  MessageSquareText,
  Package
} from 'lucide-react';
import api from '../../services/api.js';
import { formatDate } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import StockBadge from '../../components/common/StockBadge.jsx';

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get('/admin/inventory/dashboard')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Unable to load dashboard summary.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading && !data) {
    return <LoadingSpinner label="Loading dashboard overview..." />;
  }

  const stats = data?.stats || {};
  const statCards = [
    { label: 'Total Products', value: stats.totalProducts ?? 0, icon: Package, accent: 'text-[#1F2430]' },
    { label: 'In-Stock Products', value: stats.inStockProducts ?? 0, icon: CheckCircle2, accent: 'text-[#D7262E]' },
    { label: 'Low-Stock Products', value: stats.lowStockProducts ?? 0, icon: AlertTriangle, accent: 'text-amber-600' },
    { label: 'Out-of-Stock Products', value: stats.outOfStockProducts ?? 0, icon: ArchiveX, accent: 'text-red-600' },
    { label: 'Total Inquiries', value: stats.totalInquiries ?? 0, icon: Inbox, accent: 'text-[#D7262E]' }
  ];

  const recentInquiries = data?.recentInquiries || [];
  const recentProducts = data?.recentProducts || [];

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          {error}
        </div>
      )}

      {/* 5 Core Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card-corporate flex items-center justify-between p-4">
              <div>
                <p className="text-xs font-medium text-[#5B6270]">{card.label}</p>
                <p className="mt-1 font-display text-2xl font-bold text-[#1F2430]">
                  {Number(card.value).toLocaleString()}
                </p>
              </div>
              <div className="rounded border border-[#E4E7EC] bg-[#F4F5F7] p-2.5">
                <Icon className={`h-5 w-5 ${card.accent}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Module Navigation */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          to="/admin/products"
          className="card-corporate flex items-center justify-between p-5 transition-shadow hover:shadow-card"
        >
          <div className="flex items-center gap-3.5">
            <div className="rounded border border-[#E4E7EC] bg-[#F4F5F7] p-3 text-[#1F2430]">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1F2430]">Product Management</h2>
              <p className="mt-0.5 text-xs text-[#5B6270]">Add, edit, categorize, and delete catalog items</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#D7262E]" />
        </Link>

        <Link
          to="/admin/inventory"
          className="card-corporate flex items-center justify-between p-5 transition-shadow hover:shadow-card"
        >
          <div className="flex items-center gap-3.5">
            <div className="rounded border border-[#E4E7EC] bg-[#F4F5F7] p-3 text-[#D7262E]">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1F2430]">Stock Overview</h2>
              <p className="mt-0.5 text-xs text-[#5B6270]">View stock status and available quantities</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#D7262E]" />
        </Link>

        <Link
          to="/admin/inquiries"
          className="card-corporate flex items-center justify-between p-5 transition-shadow hover:shadow-card"
        >
          <div className="flex items-center gap-3.5">
            <div className="rounded border border-[#E4E7EC] bg-[#F4F5F7] p-3 text-[#D7262E]">
              <MessageSquareText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1F2430]">Inquiry Management</h2>
              <p className="mt-0.5 text-xs text-[#5B6270]">View and delete submitted customer inquiries</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#D7262E]" />
        </Link>
      </div>

      {/* Recent Products & Inquiries */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-corporate overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E4E7EC] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#1F2430]">Recent Inquiries</h2>
            <Link to="/admin/inquiries" className="text-xs font-medium text-[#D7262E] hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E4E7EC]">
            {recentInquiries.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#5B6270]">No inquiries received yet.</p>
            ) : (
              recentInquiries.map((inq) => (
                <div key={inq._id} className="px-5 py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1F2430]">{inq.fullName}</span>
                    <span className="rounded bg-[#F4F5F7] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#D7262E]">
                      {inq.type}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[#5B6270]">
                    {inq.companyName || inq.email} — {inq.productName || inq.subject || inq.type}
                  </p>
                  <p className="mt-1 text-[11px] text-[#5B6270]">{formatDate(inq.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-corporate overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E4E7EC] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#1F2430]">Recently Added Products</h2>
            <Link to="/admin/products" className="text-xs font-medium text-[#D7262E] hover:underline">
              Manage
            </Link>
          </div>
          <div className="divide-y divide-[#E4E7EC]">
            {recentProducts.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#5B6270]">No products available in database.</p>
            ) : (
              recentProducts.map((prod) => (
                <div key={prod._id} className="flex items-center justify-between gap-2 px-5 py-3 text-xs">
                  <div className="min-w-0">
                    <Link
                      to={`/admin/products/edit/${prod._id}`}
                      className="block truncate font-semibold text-[#1F2430] hover:text-[#D7262E]"
                    >
                      {prod.translations?.en?.name || prod.sku}
                    </Link>
                    <p className="text-[11px] text-[#5B6270]">{prod.sku}</p>
                  </div>
                  <StockBadge status={prod.stockStatus} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
