import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink, Menu, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import { formatDateTime } from '../../utils/formatters.js';

const AdminHeader = ({ title, onOpenSidebar }) => {
  const { admin } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get('/admin/notifications', { params: { limit: 12 } });
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // ignore transient poll failures
    }
  };

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/admin/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/admin/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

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
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E3E8ED] bg-white px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#E3E8ED] text-[#183153] lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-base font-bold text-[#183153] sm:text-xl">{title}</h1>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <form onSubmit={handleSearch} className="hidden items-center sm:flex">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#687583]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or SKU..."
              className="w-56 rounded border border-[#E3E8ED] bg-[#F5F7F9] py-1.5 pl-8 pr-3 text-xs text-[#303B46] focus:border-[#315B85] focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          className="hidden items-center gap-1 rounded border border-[#E3E8ED] px-2.5 py-1.5 text-xs font-medium text-[#315B85] hover:border-[#315B85] md:inline-flex"
        >
          <span>View Site</span>
          <ExternalLink className="h-3 w-3" />
        </Link>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              if (!notifOpen) loadNotifications();
            }}
            className="relative rounded border border-[#E3E8ED] p-2 text-[#303B46] hover:border-[#315B85] hover:text-[#183153]"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#4D8985] px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-[calc(100vw-2rem)] max-w-sm rounded border border-[#E3E8ED] bg-white shadow-card sm:w-96">
              <div className="flex items-center justify-between border-b border-[#E3E8ED] px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#183153]">
                  Notifications ({unreadCount} unread)
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#315B85] hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>
              <div className="max-h-80 divide-y divide-[#E3E8ED] overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="p-4 text-center text-xs text-[#687583]">No notifications recorded.</p>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item._id}
                      className={`px-4 py-3 text-xs ${item.isRead ? 'bg-white' : 'bg-[#F5F7F9]'}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-[#183153]">{item.title}</p>
                        {!item.isRead && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(item._id)}
                            className="shrink-0 text-[11px] font-medium text-[#315B85] hover:underline"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                      <p className="mt-1 text-[#687583]">{item.message}</p>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#687583]">
                        <span>{formatDateTime(item.createdAt)}</span>
                        {item.link && (
                          <Link
                            to={item.link}
                            onClick={() => setNotifOpen(false)}
                            className="font-medium text-[#315B85] hover:underline"
                          >
                            Open
                          </Link>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile */}
        <Link
          to="/admin/settings"
          className="flex items-center gap-2.5 rounded border border-[#E3E8ED] bg-[#F5F7F9] px-2.5 py-1.5 hover:border-[#315B85]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded bg-[#183153] text-xs font-bold text-white">
            {initials}
          </span>
          <div className="hidden text-left leading-tight md:block">
            <p className="text-xs font-semibold text-[#183153]">{admin?.name || 'Administrator'}</p>
            <p className="text-[10px] uppercase text-[#687583]">{admin?.role || 'admin'}</p>
          </div>
        </Link>
      </div>
    </header>
  );
};

export default AdminHeader;
