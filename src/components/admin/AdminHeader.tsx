'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Menu,
  Bell,
  CheckCircle2,
  AlertTriangle,
  ShoppingBag,
  Info,
  LogOut,
  User,
  ChevronDown,
  Sparkles,
} from 'lucide-react';

interface NotificationItem {
  id: string;
  type: 'low_stock' | 'order' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity: 'warning' | 'info' | 'success';
}

interface AdminHeaderProps {
  onMenuToggle: () => void;
  adminName?: string;
  adminRole?: string;
  adminEmail?: string;
}

export function AdminHeader({
  onMenuToggle,
  adminName = 'Snehalayaa Concierge',
  adminRole = 'SUPER ADMIN',
  adminEmail = 'admin@snehalayaasilks.com',
}: AdminHeaderProps) {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Polling notifications every 30 seconds
  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/admin/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Failed to poll notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id?: string) => {
    try {
      const body = id ? { id } : { markAllAsRead: true };
      const res = await fetch('/api/admin/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        if (id) {
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          );
          setUnreadCount((c) => Math.max(0, c - 1));
        } else {
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
          setUnreadCount(0);
        }
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/login', { method: 'DELETE' });
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-[62px] bg-white border-b border-[#EDE6DD] flex items-center justify-between px-4 sm:px-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      {/* Left: Hamburger for mobile + editorial subtitle */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          type="button"
          className="lg:hidden p-2 rounded-xl text-[#5C554D] hover:text-[#5A0F1E] hover:bg-[#FAF6F1] transition-colors"
          aria-label="Open mobile menu"
        >
          <Menu className="w-5 h-5 stroke-[1.8]" />
        </button>

        <div className="hidden sm:flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E5C769]" />
          <span className="text-[11px] font-heading font-medium tracking-[0.1em] uppercase text-[#7C7267]">
            Snehalayaa Flagship Boutique Management Suite
          </span>
        </div>
      </div>

      {/* Right Actions: Notifications & Profile */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Notifications Dropdown */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setNotifOpen((prev) => !prev)}
            type="button"
            className="relative p-2 rounded-xl text-[#5C554D] hover:text-[#5A0F1E] hover:bg-[#FAF6F1] transition-colors"
            aria-label={`Notifications (${unreadCount} unread)`}
          >
            <Bell className="w-5 h-5 stroke-[1.8]" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#5A0F1E] text-white text-[9px] font-bold flex items-center justify-center shadow-xs animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[340px] sm:w-[380px] bg-white rounded-[22px] border border-[#EDE6DD] shadow-[0_12px_32px_rgba(0,0,0,0.12)] p-4 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-[#EDE6DD]">
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-bold text-xs uppercase tracking-[0.08em] text-[#1A1A1A]">
                    System Notifications
                  </h3>
                  {unreadCount > 0 && (
                    <span className="text-[10px] bg-[#F8E7EA] text-[#5A0F1E] font-bold px-2 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={() => handleMarkAsRead()}
                    className="text-[11px] text-[#5A0F1E] hover:underline font-medium"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              <div className="max-h-[360px] overflow-y-auto divide-y divide-[#EDE6DD]/50 mt-1 pr-1">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#7C7267]">
                    No new alerts or notifications.
                  </div>
                ) : (
                  notifications.map((n) => {
                    const isLowStock = n.type === 'low_stock';
                    const isOrder = n.type === 'order';

                    return (
                      <div
                        key={n.id}
                        className={`py-3 px-2 flex gap-3 items-start transition-colors rounded-xl ${
                          !n.read ? 'bg-[#FAF6F1]/70' : 'hover:bg-[#FAF6F1]/30'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                            isLowStock
                              ? 'bg-rose-50 text-rose-600'
                              : isOrder
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {isLowStock ? (
                            <AlertTriangle className="w-4 h-4 stroke-[1.8]" />
                          ) : isOrder ? (
                            <ShoppingBag className="w-4 h-4 stroke-[1.8]" />
                          ) : (
                            <Info className="w-4 h-4 stroke-[1.8]" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <h4
                              className={`text-xs font-semibold truncate ${
                                !n.read ? 'text-[#1A1A1A]' : 'text-[#5C554D]'
                              }`}
                            >
                              {n.title}
                            </h4>
                            {!n.read && (
                              <button
                                onClick={() => handleMarkAsRead(n.id)}
                                title="Mark as read"
                                className="text-[10px] text-[#5A0F1E] hover:underline shrink-0"
                              >
                                Done
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-[#5C554D] leading-relaxed mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                          <span className="text-[9px] text-[#7C7267] tracking-wider uppercase font-sans mt-1 block">
                            {new Date(n.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => setProfileOpen((prev) => !prev)}
            type="button"
            className="flex items-center gap-2 p-1.5 pl-2.5 rounded-2xl hover:bg-[#FAF6F1] border border-transparent hover:border-[#EDE6DD] transition-all"
            aria-label="Admin user menu"
          >
            <div className="text-right hidden sm:block">
              <div className="text-xs font-heading font-bold text-[#1A1A1A] tracking-[0.04em]">
                {adminName}
              </div>
              <div className="text-[9px] font-heading uppercase tracking-[0.14em] text-[#5A0F1E] font-semibold">
                {adminRole}
              </div>
            </div>

            <div className="w-8 h-8 rounded-full bg-[#5A0F1E] text-white flex items-center justify-center font-heading font-bold text-xs shadow-xs border border-[#E5C769]/50">
              {adminName.slice(0, 1)}
            </div>

            <ChevronDown
              className={`w-3.5 h-3.5 text-[#5C554D] transition-transform duration-200 ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-[22px] border border-[#EDE6DD] shadow-[0_12px_32px_rgba(0,0,0,0.12)] p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2.5 border-b border-[#EDE6DD]">
                <div className="text-xs font-heading font-bold text-[#1A1A1A]">{adminName}</div>
                <div className="text-[11px] text-[#7C7267] truncate">{adminEmail}</div>
                <div className="mt-1.5 inline-block px-2 py-0.5 rounded-full bg-[#F8E7EA] text-[#5A0F1E] text-[9px] font-heading font-bold uppercase tracking-wider">
                  {adminRole}
                </div>
              </div>

              <div className="p-1 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    router.push('/admin/dashboard');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-heading text-[#5C554D] hover:text-[#5A0F1E] hover:bg-[#FAF6F1] transition-colors"
                >
                  <User className="w-4 h-4 stroke-[1.8]" />
                  <span>Account & Privileges</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    router.push('/admin/products');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-heading text-[#5C554D] hover:text-[#5A0F1E] hover:bg-[#FAF6F1] transition-colors"
                >
                  <Sparkles className="w-4 h-4 stroke-[1.8] text-[#E5C769]" />
                  <span>Catalog Studio</span>
                </button>

                <div className="pt-1 border-t border-[#EDE6DD]" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-heading text-rose-600 hover:bg-rose-50 transition-colors font-medium"
                >
                  <LogOut className="w-4 h-4 stroke-[1.8]" />
                  <span>Secure Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
