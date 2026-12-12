import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, Menu, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const AdminHeader = ({ title, onOpenSidebar }) => {
  const { admin } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/admin/products?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const initials = (admin?.name || 'AD')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E4E7EC] bg-white px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#E4E7EC] text-[#1F2430] lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-base font-bold text-[#1F2430] sm:text-xl">{title}</h1>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <form onSubmit={handleSearch} className="hidden items-center sm:flex">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5B6270]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or SKU..."
              className="w-56 rounded border border-[#E4E7EC] bg-[#F4F5F7] py-1.5 pl-8 pr-3 text-xs text-[#1F2430] focus:border-[#D7262E] focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden items-center gap-1 rounded border border-[#E4E7EC] px-2.5 py-1.5 text-xs font-medium text-[#D7262E] hover:border-[#D7262E] md:inline-flex"
        >
          <span>View Site</span>
          <ExternalLink className="h-3 w-3" />
        </Link>

        {/* Admin Profile */}
        <Link
          to="/admin/account"
          className="flex items-center gap-2.5 rounded border border-[#E4E7EC] bg-[#F4F5F7] px-2.5 py-1.5 hover:border-[#D7262E]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded bg-[#1F2430] text-xs font-bold text-white">
            {initials}
          </span>
          <div className="hidden text-left leading-tight md:block">
            <p className="text-xs font-semibold text-[#1F2430]">{admin?.name || 'Administrator'}</p>
            <p className="text-[10px] uppercase text-[#5B6270]">{admin?.role || 'admin'}</p>
          </div>
        </Link>
      </div>
    </header>
  );
};

export default AdminHeader;
