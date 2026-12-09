'use client';
import React, { useState, useEffect } from 'react';
import { AdminGuard, AdminUser } from '../AdminGuard';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { CheckCircle2, AlertCircle, X, RotateCcw } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  onUndo?: () => void;
  undoLabel?: string;
  duration?: number;
}

interface AdminLayoutProps {
  children: React.ReactNode;
  activeCounts?: {
    products?: number;
    categories?: number;
    discounts?: number;
  };
}

// Global toast event emitter for admin panel
export const adminToast = {
  listeners: new Set<(toast: ToastMessage) => void>(),
  notify(toast: Omit<ToastMessage, 'id'>) {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const fullToast: ToastMessage = { ...toast, id };
    this.listeners.forEach((fn) => fn(fullToast));
  },
  success(message: string) {
    this.notify({ type: 'success', message });
  },
  error(message: string) {
    this.notify({ type: 'error', message });
  },
  undoable(message: string, onUndo: () => void, duration = 6000) {
    this.notify({
      type: 'info',
      message,
      onUndo,
      undoLabel: 'Undo',
      duration,
    });
  },
};

export function AdminLayout({ children, activeCounts }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [counts, setCounts] = useState(activeCounts || {});
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Toast listener
  useEffect(() => {
    const handler = (toast: ToastMessage) => {
      setToasts((prev) => [...prev, toast]);
      const duration = toast.duration || 4000;
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, duration);
    };

    adminToast.listeners.add(handler);
    return () => {
      adminToast.listeners.delete(handler);
    };
  }, []);

  // Fetch initial counts and admin profile
  useEffect(() => {
    async function loadMeta() {
      try {
        const [meRes, dashRes] = await Promise.all([
          fetch('/api/admin/me'),
          fetch('/api/admin/dashboard'),
        ]);

        if (meRes.ok) {
          const meData = await meRes.json();
          setAdminUser(meData.user);
        }

        if (dashRes.ok) {
          const dashData = await dashRes.json();
          const d = dashData.data;
          setCounts({
            products: d.productsCount,
            categories: d.categoriesCount,
            discounts: d.activeDiscountsCount,
          });
        }
      } catch (e) {
        // Handled silently
      }
    }
    loadMeta();
  }, []);

  return (
    <AdminGuard>
      <div className="min-h-screen bg-[#FAF6F1] flex text-[#1A1A1A]">
        {/* Sidebar */}
        <AdminSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          counts={counts}
        />

        {/* Main Content Pane */}
        <div className="flex-1 lg:pl-[240px] flex flex-col min-w-0 transition-all duration-300">
          <AdminHeader
            onMenuToggle={() => setSidebarOpen((v) => !v)}
            adminName={adminUser?.name || 'Snehalayaa Concierge'}
            adminRole={adminUser?.role || 'SUPER ADMIN'}
            adminEmail={adminUser?.email || 'admin@snehalayaasilks.com'}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
            {children}
          </main>
        </div>

        {/* Floating Luxury Toasts & Undo Banner */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-md pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-[#EDE6DD] shadow-[0_12px_32px_rgba(0,0,0,0.12)] animate-in slide-in-from-bottom-5 fade-in duration-200"
            >
              <div className="flex items-center gap-3">
                {toast.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 stroke-[1.8] shrink-0" />
                ) : toast.type === 'error' ? (
                  <AlertCircle className="w-5 h-5 text-rose-600 stroke-[1.8] shrink-0" />
                ) : (
                  <RotateCcw className="w-5 h-5 text-[#5A0F1E] stroke-[1.8] shrink-0" />
                )}
                <span className="text-xs font-heading font-medium text-[#1A1A1A]">
                  {toast.message}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {toast.onUndo && (
                  <button
                    onClick={() => {
                      toast.onUndo?.();
                      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
                    }}
                    className="px-3 py-1 rounded-lg bg-[#5A0F1E] text-white text-[11px] font-heading font-bold uppercase tracking-wider hover:bg-[#430B16] transition-colors"
                  >
                    {toast.undoLabel || 'Undo'}
                  </button>
                )}
                <button
                  onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                  className="p-1 rounded-md text-[#7C7267] hover:text-[#1A1A1A]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminGuard>
  );
}
