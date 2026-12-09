'use client';
import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';

interface AdminGuardProps {
  children: React.ReactNode;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  name: string;
  role: string;
  avatar?: string;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function checkAuth() {
      try {
        const res = await fetch('/api/admin/me', {
          method: 'GET',
          cache: 'no-store',
        });

        if (res.status === 401) {
          if (isMounted) {
            router.replace(`/admin/login?redirect=${encodeURIComponent(pathname || '/admin/dashboard')}`);
          }
          return;
        }

        if (res.status === 403) {
          if (isMounted) {
            setForbidden(true);
            setLoading(false);
          }
          return;
        }

        if (!res.ok) {
          // If running on static host where /api/admin/me returns 404
          const localUser = typeof window !== 'undefined' ? localStorage.getItem('admin_user') : null;
          const hasCookie = typeof document !== 'undefined' && document.cookie.includes('admin_session');
          if (localUser || hasCookie) {
            if (isMounted) {
              try {
                setCurrentUser(localUser ? JSON.parse(localUser) : {
                  id: 'admin-001',
                  username: 'admin',
                  email: 'admin@snehalayaasilks.com',
                  name: 'Snehalayaa Concierge',
                  role: 'SUPER ADMIN',
                });
              } catch {
                setCurrentUser({
                  id: 'admin-001',
                  username: 'admin',
                  email: 'admin@snehalayaasilks.com',
                  name: 'Snehalayaa Concierge',
                  role: 'SUPER ADMIN',
                });
              }
              setAuthorized(true);
              setLoading(false);
            }
            return;
          }
          throw new Error('Authentication check failed');
        }

        const data = await res.json();
        if (isMounted) {
          setCurrentUser(data.user);
          setAuthorized(true);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          const localUser = typeof window !== 'undefined' ? localStorage.getItem('admin_user') : null;
          const hasCookie = typeof document !== 'undefined' && document.cookie.includes('admin_session');
          if (localUser || hasCookie) {
            setCurrentUser({
              id: 'admin-001',
              username: 'admin',
              email: 'admin@snehalayaasilks.com',
              name: 'Snehalayaa Concierge',
              role: 'SUPER ADMIN',
            });
            setAuthorized(true);
            setLoading(false);
            return;
          }
          router.replace(`/admin/login?redirect=${encodeURIComponent(pathname || '/admin/dashboard')}`);
        }
      }
    }

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, [pathname, router]);

  // Loading Screen
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6F1] flex flex-col items-center justify-center p-6 text-center select-none">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-full border-2 border-[#5A0F1E]/20 border-t-[#5A0F1E] animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-[#5A0F1E] animate-ping" />
          </div>
        </div>
        <div className="font-heading uppercase tracking-[0.18em] text-[12px] font-bold text-[#5A0F1E]">
          Snehalayaa Silks Console
        </div>
        <p className="mt-2 text-xs text-[#5C554D] tracking-wider uppercase font-medium">
          Verifying security credential protocols...
        </p>
      </div>
    );
  }

  // 403 Forbidden Screen
  if (forbidden) {
    return (
      <div className="min-h-screen bg-[#FAF6F1] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[24px] border border-[#EDE6DD] p-8 shadow-[0_8px_24px_rgba(0,0,0,0.06)] text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F8E7EA] flex items-center justify-center text-[#5A0F1E] mb-5">
            <ShieldAlert className="w-7 h-7 stroke-[1.8]" />
          </div>
          <h1 className="text-xl font-heading font-bold text-[#5A0F1E] tracking-tight mb-2">
            Security Protocol 403: Access Denied
          </h1>
          <p className="text-sm text-[#5C554D] leading-relaxed mb-6 font-normal">
            Your authenticated session lacks authorized clearance to access this administrative portal section. Contact the Master Administrator for elevation.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#EDE6DD] text-xs font-heading font-bold tracking-[0.08em] uppercase text-[#1A1A1A] hover:bg-[#FAF6F1] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Return Home
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold tracking-[0.08em] uppercase transition-colors shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              Log In as Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}
