'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { assetPath } from '@/lib/assetPath';
import { usePathname } from 'next/navigation';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  Sparkles,
  LogOut,
  ChevronRight,
  ChevronDown,
  Video,
  Store,
} from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { useStore, CURRENCY_CONFIGS, type CurrencyCode } from '@/context/StoreContext';
import { useAuth } from '@/context/AuthContext';
import { useAuthPortal } from '@/context/AuthPortalContext';
import { getAllProducts } from '@/data/catalog';
import pothysMenuData from '@/data/pothysMenu.json';

interface MenuSubLink {
  label: string;
  href: string;
}

interface MenuGroup {
  title: string;
  href: string;
  links: MenuSubLink[];
}

interface PothysMenuItem {
  label: string;
  shortLabel?: string;
  href: string;
  groups: MenuGroup[];
  isSale?: boolean;
}

const RAW_MENU: PothysMenuItem[] = pothysMenuData as PothysMenuItem[];

const POTHYS_MENU: PothysMenuItem[] = [
  ...RAW_MENU.slice(0, 8).map((item) => ({
    ...item,
    shortLabel:
      item.label === 'Cotton Saree'
        ? 'Cotton'
        : item.label === 'Pillars of Pothys'
        ? 'Pillars'
        : item.label === 'Daughters of Pothys'
        ? 'Daughters'
        : item.label === 'Bros of Pothys'
        ? 'Bros'
        : item.label === 'Women and Girls'
        ? 'Women & Girls'
        : item.label,
  })),
  {
    label: 'New Arrivals',
    shortLabel: 'New',
    href: '/collections/new-arrivals',
    groups: [],
  },
  {
    label: 'Sale',
    shortLabel: 'Sale',
    href: '/collections/sale-50',
    groups: [],
    isSale: true,
  },
];

export const Header: React.FC = () => {
  const pathname = usePathname();
  const {
    cartCount,
    wishlistCount,
    openCartDrawer,
    openWishlistDrawer,
    formatPrice,
    currency,
    setCurrency,
  } = useStore();
  const { user, isLoggedIn, logout } = useAuth();
  const { openAuthPortal } = useAuthPortal();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isScrolledDown, setIsScrolledDown] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      // Don't auto-hide if mobile menu, search modal, or mega menu is active
      if (mobileOpen || searchOpen || activeMega) {
        setIsScrolledDown(false);
        lastScrollY = currentScrollY;
        return;
      }

      // Always show near the top of the page
      if (currentScrollY <= 45) {
        setIsScrolledDown(false);
      } else if (currentScrollY > lastScrollY && currentScrollY - lastScrollY > 8) {
        // Scrolling down: hide navbar
        setIsScrolledDown(true);
      } else if (currentScrollY < lastScrollY && lastScrollY - currentScrollY > 8) {
        // Scrolling up: show navbar
        setIsScrolledDown(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileOpen, searchOpen, activeMega]);

  const allProducts = useMemo(() => getAllProducts(), []);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allProducts.slice(0, 8);
    return allProducts
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tag.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [query, allProducts]);

  const activeMenuItem = useMemo(
    () => POTHYS_MENU.find((m) => m.label === activeMega && m.groups.length > 0) || null,
    [activeMega]
  );

  return (
    <>
    <div
      className={`sticky top-0 z-40 w-full transition-transform duration-300 ease-in-out ${
        isScrolledDown ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* Subtle Luxury Top Bar */}
      <div className="bg-[#5C0A14] text-[#FAF8F5] text-[10px] tracking-[0.2em] uppercase shrink-0">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 h-8 flex items-center justify-between gap-4">
          <span className="truncate">
            Pothys Heritage • Silk Mark Certified • Complimentary Insured Shipping
          </span>
          <div className="hidden md:flex items-center gap-5 shrink-0 text-[#F5DFA0]">
            <Link
              href="/pages/store-locator"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Store className="w-3 h-3" />
              <span>Kerala Store</span>
            </Link>
            <Link
              href="/pages/shop-via-video-call"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Video className="w-3 h-3" />
              <span>Video Call Shopping</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Modern Floating-Pill Glassmorphic Navbar */}
      <header
        className="w-full bg-[#FAF8F5]/95 backdrop-blur-xl border-b border-[#E6DFD3] transition-colors relative"
        onMouseLeave={() => setActiveMega(null)}
      >
        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile Menu + Pothys Logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E0D7CA] bg-white flex items-center justify-center text-[#181512] hover:bg-[#FAF4EC] transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <Link href="/" className="flex items-center shrink-0" aria-label="Pothys Home">
              <img
                src={assetPath('/images/pothys-logo.png')}
                alt="POTHYS"
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Center: Modern Frosted Pill Navigation Dock */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-0.5 px-2 py-1 rounded-full bg-white/95 border border-[#E6DFD3] shadow-[0_4px_20px_rgba(24,21,18,0.05)] max-w-full overflow-hidden"
          >
            {POTHYS_MENU.map((item) => {
              const isOpen = activeMega === item.label;
              const isActive = pathname === item.href;
              return (
                <div
                  key={item.label}
                  onMouseEnter={() => setActiveMega(item.groups.length > 0 ? item.label : null)}
                  className="relative shrink-0"
                >
                  <Link
                    href={item.href}
                    onClick={() => setActiveMega(null)}
                    className={
                      item.isSale
                        ? 'inline-flex items-center px-2.5 xl:px-3 py-1.5 rounded-full bg-[#B85A5A] text-white text-[10.5px] xl:text-[11px] font-semibold uppercase tracking-[0.08em] hover:bg-[#5C0A14] transition-colors'
                        : `relative inline-flex items-center gap-0.5 xl:gap-1 px-2 xl:px-3 py-1.5 rounded-full text-[10.5px] xl:text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                            isOpen || isActive
                              ? 'text-[#5C0A14] bg-[#FAF4EC]'
                              : 'text-[#3B352F] hover:text-[#5C0A14] hover:bg-[#FAF4EC]/70'
                          }`
                    }
                  >
                    <span>{item.shortLabel || item.label}</span>
                    {item.groups.length > 0 && (
                      <ChevronDown
                        className={`w-3 h-3 opacity-60 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 opacity-100' : ''
                        }`}
                      />
                    )}
                  </Link>
                </div>
              );
            })}

            <Link
              href="/mens-runway"
              className="ml-0.5 inline-flex items-center gap-1 xl:gap-1.5 px-2.5 xl:px-3.5 py-1.5 rounded-full bg-[#181512] text-white text-[10.5px] xl:text-[11px] font-semibold uppercase tracking-[0.08em] hover:bg-[#5C0A14] transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3 h-3 text-[#E5C158]" />
              <span>Runway</span>
            </Link>
          </nav>

          {/* Right: Circular Pill Utility Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden md:flex items-center h-8 sm:h-9 px-2 sm:px-2.5 rounded-full border border-[#E0D7CA] bg-white text-[10.5px] sm:text-[11px] font-medium text-[#3B352F]">
              <select
                id="currency-select"
                name="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                aria-label="Select currency"
                className="bg-transparent outline-none cursor-pointer"
              >
                {Object.values(CURRENCY_CONFIGS).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} {c.symbol}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalog"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E0D7CA] bg-white flex items-center justify-center text-[#181512] hover:border-[#5C0A14] hover:text-[#5C0A14] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              type="button"
              onClick={openWishlistDrawer}
              aria-label={wishlistCount > 0 ? `Wishlist (${wishlistCount})` : 'Wishlist'}
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E0D7CA] bg-white flex items-center justify-center text-[#181512] hover:border-[#5C0A14] hover:text-[#5C0A14] transition-colors cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {wishlistCount > 0 && (
                <span aria-hidden="true" className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#5C0A14] text-white text-[9px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={openCartDrawer}
              data-cart-bag="true"
              aria-label={`Shopping bag (${cartCount})`}
              className="relative h-8 sm:h-9 px-2.5 sm:px-3 rounded-full bg-[#5C0A14] text-white flex items-center justify-center gap-1.5 hover:bg-[#181512] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span aria-hidden="true" className="text-[10.5px] sm:text-[11px] font-semibold tabular-nums">{cartCount}</span>
            </button>

            {isLoggedIn && user ? (
              <div className="hidden sm:flex items-center gap-1.5 pl-1">
                <Link
                  href="/account"
                  className="h-8 sm:h-9 px-3 rounded-full border border-[#E0D7CA] bg-white flex items-center text-[10.5px] sm:text-[11px] font-medium text-[#181512] hover:border-[#5C0A14]"
                >
                  {user.name?.split(' ')[0] || 'Account'}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E0D7CA] bg-white flex items-center justify-center text-[#6E655B] hover:text-[#5C0A14]"
                  aria-label="Log out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => openAuthPortal(e.currentTarget.getBoundingClientRect(), 'signin')}
                aria-label="Sign in"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E0D7CA] bg-white flex items-center justify-center text-[#181512] hover:border-[#5C0A14] hover:text-[#5C0A14] transition-colors cursor-pointer"
              >
                <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Desktop Mega-Menu Dropdown */}
        <AnimatePresence>
          {activeMenuItem && (
            <m.div
              key={activeMenuItem.label}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block absolute left-0 right-0 top-full bg-white border-b border-[#E6DFD3] shadow-2xl z-40"
            >
              <div className="max-w-[1680px] mx-auto px-6 lg:px-10 py-8">
                <div className="grid grid-cols-3 gap-8">
                  {activeMenuItem.groups.map((grp, gIdx) => (
                    <div key={`${activeMenuItem.label}-${grp.title}-${gIdx}`} className="space-y-3">
                      <Link
                        href={grp.href}
                        onClick={() => setActiveMega(null)}
                        className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#5C0A14] border-b border-[#E6DFD3] pb-2 hover:underline underline-offset-4"
                      >
                        {grp.title}
                      </Link>
                      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 max-h-64 overflow-y-auto pr-2">
                        {grp.links.map((lnk, lIdx) => (
                          <li key={`${lnk.href}-${lIdx}`}>
                            <Link
                              href={lnk.href}
                              onClick={() => setActiveMega(null)}
                              className="text-xs text-[#44403C] hover:text-[#5C0A14] hover:underline underline-offset-2 block py-0.5 truncate"
                            >
                              {lnk.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                {activeMenuItem.label === 'Bros of Pothys' && (
                  <div className="mt-6 pt-4 border-t border-[#E6DFD3] flex items-center justify-between">
                    <span className="text-xs text-[#6E655B]">
                      Explore our interactive 3D Men&apos;s Lookbook
                    </span>
                    <Link
                      href="/mens-runway"
                      onClick={() => setActiveMega(null)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#181512] text-white px-5 py-2 text-[11px] font-semibold uppercase tracking-wider hover:bg-[#5C0A14]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#E5C158]" />
                      Open Men&apos;s Runway
                    </Link>
                  </div>
                )}
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </header>
    </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            key="mobile-nav-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm xl:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <m.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-80 max-w-[88vw] h-full bg-[#FAF8F5] p-5 flex flex-col gap-4 overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-4">
                <img src={assetPath('/images/pothys-logo.png')} alt="POTHYS" className="h-7 w-auto" />
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <Link
                href="/mens-runway"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 rounded-full bg-[#181512] text-white py-3 text-xs font-semibold uppercase tracking-wider"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E5C158]" />
                Men&apos;s Runway — Try the Look
              </Link>

              <nav className="flex flex-col divide-y divide-[#EAE2D6]">
                {POTHYS_MENU.map((item) => {
                  const expanded = mobileExpanded === item.label;
                  return (
                    <div key={item.label} className="py-2.5">
                      <div className="flex items-center justify-between">
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`text-sm font-medium ${
                            item.isSale ? 'text-[#B85A5A] font-bold' : 'text-[#181512]'
                          }`}
                        >
                          {item.label}
                        </Link>
                        {item.groups.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setMobileExpanded(expanded ? null : item.label)}
                            className="p-1.5 text-[#6E655B]"
                            aria-label={`Expand ${item.label}`}
                          >
                            <ChevronRight
                              className={`w-4 h-4 transition-transform ${expanded ? 'rotate-90' : ''}`}
                            />
                          </button>
                        )}
                      </div>
                      {expanded && item.groups.length > 0 && (
                        <div className="mt-2 pl-3 space-y-3 border-l border-[#E0D7CA]">
                          {item.groups.map((grp, gIdx) => (
                            <div key={`${grp.title}-${gIdx}`} className="space-y-1">
                              <Link
                                href={grp.href}
                                onClick={() => setMobileOpen(false)}
                                className="block text-[11px] font-bold uppercase tracking-wider text-[#5C0A14]"
                              >
                                {grp.title}
                              </Link>
                              <div className="flex flex-col gap-1">
                                {grp.links.map((lnk, lIdx) => (
                                  <Link
                                    key={`${lnk.href}-${lIdx}`}
                                    href={lnk.href}
                                    onClick={() => setMobileOpen(false)}
                                    className="text-xs text-[#55514C] py-0.5"
                                  >
                                    {lnk.label}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </m.aside>
          </m.div>
        )}
      </AnimatePresence>

      {/* Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <m.div
            key="header-search-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <m.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] shadow-2xl p-6"
            >
              <div className="flex items-center gap-3 border-b border-[#E6DFD3] pb-3">
                <Search className="w-5 h-5 text-[#6E655B]" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Pure Silk, Kurtis, Men's Wear, Kids Wear, Girls Ethnic..."
                  className="w-full text-sm outline-none bg-transparent"
                />
                <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search">
                  <X className="w-5 h-5 text-[#6E655B]" />
                </button>
              </div>
              <div className="mt-4 max-h-96 overflow-y-auto divide-y divide-[#EAE2D6]">
                {results.map((item, idx) => (
                  <Link
                    key={`${item.id}-${idx}`}
                    href={`/product/${item.id}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-4 py-3 hover:bg-white px-2 rounded-lg transition-colors"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-12 h-14 object-cover rounded bg-[#EAE2D6]"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-[#6E655B]">
                        {item.category}
                      </p>
                      <p className="text-sm font-medium text-[#181512] truncate">{item.title}</p>
                    </div>
                    <span className="text-sm font-semibold text-[#5C0A14]">
                      {formatPrice(item.price)}
                    </span>
                  </Link>
                ))}
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
};
