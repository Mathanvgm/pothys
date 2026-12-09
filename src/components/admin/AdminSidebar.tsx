'use client';
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Percent,
  ArrowLeft,
  X,
  ExternalLink,
  LayoutList,
} from 'lucide-react';

interface SidebarCounts {
  products?: number;
  categories?: number;
  discounts?: number;
}

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  counts?: SidebarCounts;
}

export function AdminSidebar({ isOpen, onClose, counts = {} }: AdminSidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      label: 'Dashboard',
      href: '/admin/dashboard',
      icon: LayoutDashboard,
      count: undefined,
    },
    {
      label: 'Products',
      href: '/admin/products',
      icon: Package,
      count: counts.products,
    },
    {
      label: 'Menu',
      href: '/admin/menu',
      icon: LayoutList,
      count: undefined,
    },
    {
      label: 'Discounts',
      href: '/admin/discounts',
      icon: Percent,
      count: counts.discounts,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-[240px] bg-white border-r border-[#EDE6DD] flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Top Header & Brand */}
        <div className="flex flex-col">
          <div className="h-[62px] px-5 flex items-center justify-between border-b border-[#EDE6DD]">
            <Link href="/admin/dashboard" className="flex items-center gap-2.5 group">
              <div className="relative">
                <Image
                  src="/assets/images/snehalayaa-logo.png"
                  alt="Snehalayaa Silks"
                  width={130}
                  height={32}
                  className="h-6 w-auto object-contain"
                  priority
                />
              </div>
            </Link>

            {/* Mobile close button */}
            <button
              onClick={onClose}
              type="button"
              className="lg:hidden p-1.5 rounded-lg text-[#5C554D] hover:text-[#5A0F1E] hover:bg-[#FAF6F1]"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5 stroke-[1.8]" />
            </button>
          </div>

          {/* Status Sub-badge */}
          <div className="px-5 py-3 border-b border-[#EDE6DD]/60 bg-[#FAF6F1]/50 flex items-center justify-between">
            <span className="text-[10px] font-heading font-bold uppercase tracking-[0.14em] text-[#5A0F1E]">
              CONSOLE ADMIN
            </span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-medium text-[#5C554D] tracking-wider uppercase">
                LIVE
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 mt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin/dashboard' && pathname?.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`group relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-heading tracking-[0.08em] uppercase transition-all duration-200 ${
                    isActive
                      ? 'bg-[#F8E7EA] text-[#5A0F1E] font-bold shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                      : 'text-[#5C554D] hover:text-[#5A0F1E] hover:bg-[#FAF6F1]'
                  }`}
                >
                  {/* Left Accent Pill when active */}
                  {isActive && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[3.5px] bg-[#5A0F1E] rounded-r-full" />
                  )}

                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 stroke-[1.8] transition-transform duration-200 ${
                        isActive ? 'text-[#5A0F1E]' : 'text-[#7C7267] group-hover:text-[#5A0F1E] group-hover:scale-105'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>

                  {/* Real-time Count Badge */}
                  {item.count !== undefined && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-sans font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#5A0F1E] text-white'
                          : 'bg-[#EDE6DD] text-[#5C554D] group-hover:bg-[#F8E7EA] group-hover:text-[#5A0F1E]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Storefront Link */}
        <div className="p-4 border-t border-[#EDE6DD]">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-[11px] font-heading font-medium tracking-[0.06em] text-[#5C554D] hover:text-[#5A0F1E] hover:bg-[#FAF6F1] transition-colors border border-transparent hover:border-[#EDE6DD]"
          >
            <div className="flex items-center gap-2">
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.8]" />
              <span>Return to Storefront</span>
            </div>
            <ExternalLink className="w-3 h-3 text-[#7C7267]" />
          </Link>
        </div>
      </aside>
    </>
  );
}
