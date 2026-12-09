import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArchiveX,
  CheckCircle2,
  Eye,
  Inbox,
  MailWarning,
  Package,
  Users
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import api from '../../services/api.js';
import { formatDate } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import StockBadge from '../../components/common/StockBadge.jsx';

const DATE_RANGES = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '90d', label: 'Last 90 Days' },
  { key: 'year', label: 'This Year' }
];

const AdminDashboardPage = () => {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/admin/analytics/overview', { params: { range } })
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  if (loading && !data) {
    return <LoadingSpinner label="Loading dashboard analytics..." />;
  }

  const stats = data?.stats || {};
  const statCards = [
    { label: 'Total Visitors', value: stats.totalVisitors ?? 0, icon: Users, accent: 'text-[#315B85]' },
    { label: 'Unique Visitors', value: stats.uniqueVisitors ?? 0, icon: Activity, accent: 'text-[#4D8985]' },
    { label: 'Total Page Views', value: stats.totalPageViews ?? 0, icon: Eye, accent: 'text-[#183153]' },
    { label: 'Total Products', value: stats.totalProducts ?? 0, icon: Package, accent: 'text-[#183153]' },
    { label: 'Active Products', value: stats.activeProducts ?? 0, icon: CheckCircle2, accent: 'text-[#4D8985]' },
    { label: 'Low Stock Products', value: stats.lowStockProducts ?? 0, icon: AlertTriangle, accent: 'text-amber-600' },
    { label: 'Out of Stock Products', value: stats.outOfStockProducts ?? 0, icon: ArchiveX, accent: 'text-red-600' },
    { label: 'Total Inquiries', value: stats.totalInquiries ?? 0, icon: Inbox, accent: 'text-[#315B85]' },
    { label: 'New Inquiries', value: stats.newInquiries ?? 0, icon: MailWarning, accent: 'text-[#4D8985]' }
  ];

  const visitorsTrend = data?.visitorsTrend || [];
  const mostViewedProducts = data?.mostViewedProducts || [];
  const topPages = data?.topPages || [];
  const recentInquiries = data?.recentInquiries || [];
  const recentProducts = data?.recentProducts || [];

  return (
    <div className="space-y-6">
      {/* Date Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E3E8ED] bg-white px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#687583]">
          Reporting Window
        </p>
        <div className="flex flex-wrap gap-1.5">
          {DATE_RANGES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setRange(item.key)}
              className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                range === item.key
                  ? 'border-[#183153] bg-[#183153] text-white'
                  : 'border-[#E3E8ED] bg-white text-[#303B46] hover:border-[#315B85]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 9 Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card-corporate flex items-center justify-between p-4">
              <div>
                <p className="text-xs font-medium text-[#687583]">{card.label}</p>
                <p className="mt-1 font-display text-2xl font-bold text-[#183153]">
                  {Number(card.value).toLocaleString()}
                </p>
              </div>
              <div className="rounded border border-[#E3E8ED] bg-[#F5F7F9] p-2.5">
                <Icon className={`h-5 w-5 ${card.accent}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-corporate p-5 lg:col-span-7">
          <h2 className="section-heading-bar mb-4 text-sm font-bold uppercase tracking-wide text-[#183153]">
            Visitors & Page Views Over Time
          </h2>
          {visitorsTrend.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-[#687583]">
              No visitor activity recorded for this reporting period yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={visitorsTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E3E8ED" />
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#687583' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#687583' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="pageViews"
                    name="Page Views"
                    stroke="#183153"
                    fill="#183153"
                    fillOpacity={0.12}
                  />
                  <Area
                    type="monotone"
                    dataKey="visitors"
                    name="Visitors"
                    stroke="#315B85"
                    fill="#315B85"
                    fillOpacity={0.18}
                  />
                  <Area
                    type="monotone"
                    dataKey="uniqueVisitors"
                    name="Unique Visitors"
                    stroke="#4D8985"
                    fill="#4D8985"
                    fillOpacity={0.18}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card-corporate p-5 lg:col-span-5">
          <h2 className="section-heading-bar mb-4 text-sm font-bold uppercase tracking-wide text-[#183153]">
            Most Viewed Products
          </h2>
          {mostViewedProducts.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-[#687583]">
              No product detail page views recorded in this period yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mostViewedProducts} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E3E8ED" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#687583' }} />
                  <YAxis type="category" dataKey="sku" width={88} tick={{ fontSize: 11, fill: '#183153' }} />
                  <Tooltip />
                  <Bar dataKey="rangeViews" name="Views" fill="#315B85" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Tables Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Most Visited Pages */}
        <div className="card-corporate overflow-hidden lg:col-span-4">
          <div className="border-b border-[#E3E8ED] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#183153]">Most Visited Pages</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7F9] text-[#687583]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Path</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Views</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Unique</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8ED]">
                {topPages.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-4 py-6 text-center text-[#687583]">
                      No page views recorded yet.
                    </td>
                  </tr>
                ) : (
                  topPages.map((pg) => (
                    <tr key={pg.path}>
                      <td className="max-w-[160px] truncate px-4 py-2.5 font-medium text-[#183153]">{pg.path}</td>
                      <td className="px-4 py-2.5 text-right">{pg.views}</td>
                      <td className="px-4 py-2.5 text-right text-[#687583]">{pg.uniqueVisitors}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Inquiries */}
        <div className="card-corporate overflow-hidden lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E3E8ED] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#183153]">Recent Inquiries</h2>
            <Link to="/admin/inquiries" className="text-xs font-medium text-[#315B85] hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E3E8ED]">
            {recentInquiries.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#687583]">No inquiries received yet.</p>
            ) : (
              recentInquiries.map((inq) => (
                <div key={inq._id} className="px-5 py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#183153]">{inq.fullName}</span>
                    <span className="rounded bg-[#F5F7F9] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#315B85]">
                      {inq.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[#687583]">
                    {inq.companyName || inq.email} — {inq.productName || inq.subject || inq.type}
                  </p>
                  <p className="mt-1 text-[11px] text-[#687583]">{formatDate(inq.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recently Added Products */}
        <div className="card-corporate overflow-hidden lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E3E8ED] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#183153]">Recently Added Products</h2>
            <Link to="/admin/products" className="text-xs font-medium text-[#315B85] hover:underline">
              Manage
            </Link>
          </div>
          <div className="divide-y divide-[#E3E8ED]">
            {recentProducts.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#687583]">No products available.</p>
            ) : (
              recentProducts.map((prod) => (
                <div key={prod._id} className="flex items-center justify-between gap-2 px-5 py-3 text-xs">
                  <div className="min-w-0">
                    <Link
                      to={`/admin/products/edit/${prod._id}`}
                      className="block truncate font-semibold text-[#183153] hover:text-[#315B85]"
                    >
                      {prod.translations?.en?.name || prod.sku}
                    </Link>
                    <p className="text-[11px] text-[#687583]">{prod.sku}</p>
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
