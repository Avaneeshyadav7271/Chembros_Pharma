import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Boxes,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Package,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import BrandLogo from '../common/BrandLogo.jsx';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  {
    to: '/admin/products',
    label: 'Product Management',
    icon: Package,
    matchPaths: ['/admin/products', '/admin/categories']
  },
  { to: '/admin/inventory', label: 'Stock Overview', icon: Boxes },
  { to: '/admin/inquiries', label: 'Inquiry Management', icon: MessageSquareText }
];

const AdminSidebar = ({ mobileOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const sidebarContent = (
    <div className="flex h-full w-64 flex-col bg-[#1F2430] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <BrandLogo companyName="Chembros Pharma" subtitle="Admin Portal" variant="light" size="sm" />
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const matchesCustom = item.matchPaths
            ? item.matchPaths.some((p) => location.pathname.startsWith(p))
            : false;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive || matchesCustom
                    ? 'bg-[#D7262E] text-white'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded px-3.5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden shrink-0 lg:block">{sidebarContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={onClose} />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
