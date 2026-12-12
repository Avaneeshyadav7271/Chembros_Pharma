import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar.jsx';
import AdminHeader from '../components/admin/AdminHeader.jsx';
import SeoHead from '../components/common/SeoHead.jsx';

const resolvePageTitle = (pathname) => {
  if (pathname.startsWith('/admin/products/new')) return 'Add Product';
  if (pathname.startsWith('/admin/products/edit')) return 'Edit Product';
  if (pathname.startsWith('/admin/products')) return 'Product Management';
  if (pathname.startsWith('/admin/categories')) return 'Product Categories';
  if (pathname.startsWith('/admin/inventory')) return 'Stock Overview';
  if (pathname.startsWith('/admin/inquiries')) return 'Inquiry Management';
  if (pathname.startsWith('/admin/account')) return 'Account & Security';
  return 'Dashboard Overview';
};

const AdminLayout = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen overflow-x-clip bg-[#F4F5F7] text-[#1F2430]">
      <SeoHead title={resolvePageTitle(location.pathname)} noindex />
      <AdminSidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          title={resolvePageTitle(location.pathname)}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
