import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import api from '../../services/api.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

const DATE_RANGES = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '90d', label: 'Last 90 Days' },
  { key: 'year', label: 'This Year' }
];

const CHART_COLORS = ['#183153', '#315B85', '#4D8985', '#687583'];

const AdminAnalyticsPage = () => {
  const [range, setRange] = useState('30d');
  const [granularity, setGranularity] = useState('daily');
  const [visitorData, setVisitorData] = useState(null);
  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.get('/admin/analytics/visitors', { params: { range } }),
      api.get('/admin/analytics/products', { params: { range } })
    ])
      .then(([visRes, prodRes]) => {
        if (!active) return;
        setVisitorData(visRes.data);
        setProductData(prodRes.data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  if (loading && !visitorData) {
    return <LoadingSpinner label="Loading visitor analytics..." />;
  }

  const summary = visitorData?.summary || { totalVisitors: 0, uniqueVisitors: 0, totalPageViews: 0 };
  const series = visitorData?.[granularity] || [];
  const trafficSources = visitorData?.trafficSources || [];
  const deviceCategories = visitorData?.deviceCategories || [];
  const topPages = visitorData?.topPages || [];
  const rangeTopProducts = productData?.rangeTopProducts || [];

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="card-corporate flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex flex-wrap gap-1.5">
          {DATE_RANGES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setRange(item.key)}
              className={`rounded border px-3 py-1.5 text-xs font-medium ${
                range === item.key
                  ? 'border-[#183153] bg-[#183153] text-white'
                  : 'border-[#E3E8ED] bg-white text-[#303B46] hover:border-[#315B85]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {['daily', 'weekly', 'monthly'].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGranularity(g)}
              className={`rounded border px-3 py-1.5 text-xs font-semibold capitalize ${
                granularity === g
                  ? 'border-[#315B85] bg-[#315B85] text-white'
                  : 'border-[#E3E8ED] bg-white text-[#687583]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-corporate p-5">
          <p className="text-xs font-medium text-[#687583]">Total Visitors (Sessions)</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#183153]">{summary.totalVisitors}</p>
        </div>
        <div className="card-corporate p-5">
          <p className="text-xs font-medium text-[#687583]">Unique Visitors</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#4D8985]">{summary.uniqueVisitors}</p>
        </div>
        <div className="card-corporate p-5">
          <p className="text-xs font-medium text-[#687583]">Total Page Views</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#315B85]">{summary.totalPageViews}</p>
        </div>
      </div>

      {/* Main Trend Chart */}
      <div className="card-corporate p-5">
        <h2 className="section-heading-bar mb-4 text-sm font-bold uppercase tracking-wide text-[#183153]">
          Traffic Trend ({granularity})
        </h2>
        {series.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-xs text-[#687583]">
            No visitor sessions recorded for this period yet.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E8ED" />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#687583' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#687583' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="pageViews" name="Page Views" stroke="#183153" strokeWidth={2} />
                <Line type="monotone" dataKey="visitors" name="Visitors" stroke="#315B85" strokeWidth={2} />
                <Line type="monotone" dataKey="uniqueVisitors" name="Unique Visitors" stroke="#4D8985" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Device Categories & Traffic Sources */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-corporate p-5">
          <h2 className="section-heading-bar mb-4 text-sm font-bold uppercase tracking-wide text-[#183153]">
            Device Categories
          </h2>
          {deviceCategories.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-xs text-[#687583]">No device data yet.</div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deviceCategories}
                    dataKey="count"
                    nameKey="device"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {deviceCategories.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card-corporate p-5">
          <h2 className="section-heading-bar mb-4 text-sm font-bold uppercase tracking-wide text-[#183153]">
            Traffic Sources
          </h2>
          {trafficSources.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-xs text-[#687583]">No referrer data yet.</div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trafficSources}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E3E8ED" />
                  <XAxis dataKey="source" tick={{ fontSize: 11, fill: '#183153' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#687583' }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Page Views" fill="#315B85" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Top Pages & Top Products */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-corporate overflow-hidden">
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
                      No page view records yet.
                    </td>
                  </tr>
                ) : (
                  topPages.map((pg) => (
                    <tr key={pg.path}>
                      <td className="px-4 py-2.5 font-medium text-[#183153]">{pg.path}</td>
                      <td className="px-4 py-2.5 text-right">{pg.views}</td>
                      <td className="px-4 py-2.5 text-right text-[#687583]">{pg.uniqueVisitors}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-corporate overflow-hidden">
          <div className="border-b border-[#E3E8ED] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#183153]">Most Viewed Products</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7F9] text-[#687583]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">SKU</th>
                  <th className="px-4 py-2.5 font-semibold">Product</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Range Views</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8ED]">
                {rangeTopProducts.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-4 py-6 text-center text-[#687583]">
                      No product page views recorded yet.
                    </td>
                  </tr>
                ) : (
                  rangeTopProducts.map((prod) => (
                    <tr key={prod.productId}>
                      <td className="px-4 py-2.5 font-semibold text-[#315B85]">{prod.sku}</td>
                      <td className="max-w-[200px] truncate px-4 py-2.5 text-[#183153]">{prod.name}</td>
                      <td className="px-4 py-2.5 text-right font-semibold">{prod.rangeViews}</td>
                      <td className="px-4 py-2.5 text-right text-[#687583]">{prod.totalViews}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
