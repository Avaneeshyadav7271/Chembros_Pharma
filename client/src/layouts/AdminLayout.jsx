import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar.jsx';
import AdminHeader from '../components/admin/AdminHeader.jsx';

const resolvePageTitle = (pathname) => {
  if (pathname.startsWith('/admin/products/new')) return 'Add Product';
  if (pathname.startsWith('/admin/products/edit')) return 'Edit Product';
  if (pathname.startsWith('/admin/products')) return 'Product Management';
  if (pathname.startsWith('/admin/inventory')) return 'Inventory Management';
  if (pathname.startsWith('/admin/categories')) return 'Category Management';
  if (pathname.startsWith('/admin/inquiries')) return 'Inquiry Management';
  if (pathname.startsWith('/admin/analytics')) return 'Visitor Analytics';
  if (pathname.startsWith('/admin/content')) return 'Website Content Management';
  if (pathname.startsWith('/admin/settings')) return 'Company & Admin Settings';
  return 'Dashboard Overview';
};

const AdminLayout = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen overflow-x-clip bg-[#F5F7F9] text-[#303B46]">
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
