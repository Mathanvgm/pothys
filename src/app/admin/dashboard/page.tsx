'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  ShoppingBag,
  Heart,
  Package,
  Layers,
  Percent,
  TrendingUp,
  ArrowRight,
  Plus,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

interface MetricData {
  cartItemsCount: number;
  wishlistCount: number;
  productsCount: number;
  categoriesCount: number;
  activeDiscountsCount: number;
  totalCustomersCount: number;
  lowStockCount: number;
  recentInventory: Array<{
    id: string;
    sku: string;
    title: string;
    category: string;
    price: string;
    stock: number;
    status: 'active' | 'hidden';
    images: string[];
  }>;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState('Snehalayaa Concierge');
  const [metrics, setMetrics] = useState<MetricData>({
    cartItemsCount: 48,
    wishlistCount: 156,
    productsCount: 35,
    categoriesCount: 9,
    activeDiscountsCount: 3,
    totalCustomersCount: 1840,
    lowStockCount: 4,
    recentInventory: [],
  });

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await fetch('/api/admin/dashboard');
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setMetrics(json.data);
          }
          if (json.admin?.name) {
            setAdminName(json.admin.name);
          }
        }
      } catch (e) {
        console.error('Failed to fetch dashboard data:', e);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const statCards = [
    {
      title: 'Cart Items',
      value: metrics.cartItemsCount,
      icon: ShoppingBag,
      color: 'bg-rose-50 text-rose-700 border-rose-100',
      tag: 'ACTIVE SESSIONS',
    },
    {
      title: 'Wishlisted',
      value: metrics.wishlistCount,
      icon: Heart,
      color: 'bg-pink-50 text-pink-700 border-pink-100',
      tag: 'SAVED HEIRLOOMS',
    },
    {
      title: 'Products',
      value: metrics.productsCount,
      icon: Package,
      color: 'bg-amber-50 text-amber-800 border-amber-100',
      tag: 'IN CATALOG',
    },
    {
      title: 'Categories',
      value: metrics.categoriesCount,
      icon: Layers,
      color: 'bg-emerald-50 text-emerald-800 border-emerald-100',
      tag: 'WEAVE TAXONOMIES',
    },
    {
      title: 'Active Discounts',
      value: metrics.activeDiscountsCount,
      icon: Percent,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      tag: 'COUPON CODES',
    },
    {
      title: 'Total Customers',
      value: metrics.totalCustomersCount.toLocaleString('en-IN'),
      icon: TrendingUp,
      color: 'bg-purple-50 text-purple-700 border-purple-100',
      tag: 'PATRON NETWORK',
    },
  ];

  return (
    <AdminLayout activeCounts={{ products: metrics.productsCount, categories: metrics.categoriesCount, discounts: metrics.activeDiscountsCount }}>
      <div className="space-y-7">
        {/* Top Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-[24px] border border-[#EDE6DD] p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-[#E5C769]" />
              <span className="text-[10px] font-heading font-bold uppercase tracking-[0.14em] text-[#5A0F1E]">
                EDITORIAL COMMAND
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-heading font-bold text-[#1A1A1A] tracking-tight">
              Welcome back, {adminName} 👋
            </h1>
            <p className="text-xs text-[#5C554D] mt-1">
              Overview of catalog inventory, live patron interactions, and store metrics.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold uppercase tracking-[0.08em] shadow-[0_4px_14px_rgba(90,15,30,0.18)] transition-all hover:shadow-[0_6px_20px_rgba(90,15,30,0.25)]"
            >
              <Package className="w-4 h-4 stroke-[1.8]" />
              <span>Manage Products</span>
            </Link>
          </div>
        </div>

        {/* 6 Stat Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5 sm:gap-4">
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="bg-white rounded-[22px] border border-[#EDE6DD] p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center ${stat.color}`}
                  >
                    <Icon className="w-4.5 h-4.5 stroke-[1.8]" />
                  </div>
                  <span className="text-[8.5px] font-heading font-bold uppercase tracking-[0.1em] text-[#7C7267] bg-[#FAF6F1] px-2 py-0.5 rounded-full border border-[#EDE6DD]">
                    {stat.tag}
                  </span>
                </div>

                <div>
                  <div className="text-xs font-heading font-medium text-[#5C554D]">
                    {stat.title}
                  </div>
                  <div className="text-xl sm:text-2xl font-heading font-bold text-[#1A1A1A] mt-0.5 tracking-tight">
                    {loading ? '—' : stat.value}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Action Navigation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/admin/products"
            className="p-5 rounded-[22px] bg-white border border-[#EDE6DD] hover:border-[#5A0F1E]/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-xl bg-[#F8E7EA] text-[#5A0F1E] flex items-center justify-center">
                <Plus className="w-4 h-4 stroke-[1.8]" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#7C7267] group-hover:text-[#5A0F1E] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <h3 className="text-sm font-heading font-bold text-[#1A1A1A]">New Silk Saree</h3>
            <p className="text-[11px] text-[#5C554D] mt-1 leading-relaxed">
              Add new catalog product with SKU, tested zari details & gallery.
            </p>
          </Link>

          <Link
            href="/admin/categories"
            className="p-5 rounded-[22px] bg-white border border-[#EDE6DD] hover:border-[#5A0F1E]/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
                <Layers className="w-4 h-4 stroke-[1.8]" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#7C7267] group-hover:text-[#5A0F1E] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <h3 className="text-sm font-heading font-bold text-[#1A1A1A]">Taxonomy & Submenus</h3>
            <p className="text-[11px] text-[#5C554D] mt-1 leading-relaxed">
              Manage Bridal, Kanjivaram, Maharani submenus & descriptions.
            </p>
          </Link>

          <Link
            href="/admin/discounts"
            className="p-5 rounded-[22px] bg-white border border-[#EDE6DD] hover:border-[#5A0F1E]/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <Percent className="w-4 h-4 stroke-[1.8]" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#7C7267] group-hover:text-[#5A0F1E] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <h3 className="text-sm font-heading font-bold text-[#1A1A1A]">Promos & Vouchers</h3>
            <p className="text-[11px] text-[#5C554D] mt-1 leading-relaxed">
              Create seasonal coupon codes with minimum cart thresholds.
            </p>
          </Link>

          <Link
            href="/admin/products?sortBy=stock&sortOrder=asc"
            className="p-5 rounded-[22px] bg-white border border-[#EDE6DD] hover:border-[#5A0F1E]/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 stroke-[1.8]" />
              </div>
              <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full">
                {metrics.lowStockCount} Alert{metrics.lowStockCount === 1 ? '' : 's'}
              </span>
            </div>
            <h3 className="text-sm font-heading font-bold text-[#1A1A1A]">Low Stock Monitor</h3>
            <p className="text-[11px] text-[#5C554D] mt-1 leading-relaxed">
              Immediate inspection of items at or below 3 units.
            </p>
          </Link>
        </div>

        {/* Live Inventory Preview Table */}
        <div className="bg-white rounded-[26px] border border-[#EDE6DD] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-[#EDE6DD] flex items-center justify-between">
            <div>
              <h2 className="text-base font-heading font-bold text-[#1A1A1A]">
                Live Inventory Preview
              </h2>
              <p className="text-xs text-[#5C554D] mt-0.5">
                Real-time stock statuses from Snehalayaa flagship warehouse
              </p>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 text-xs font-heading font-bold uppercase tracking-[0.08em] text-[#5A0F1E] hover:text-[#430B16] transition-colors"
            >
              <span>View All ({metrics.productsCount})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF6F1]/70 border-b border-[#EDE6DD] text-[10px] font-heading uppercase tracking-[0.1em] text-[#5C554D]">
                <tr>
                  <th className="py-3 px-5">Product Details</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Stock Status</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE6DD]/60">
                {metrics.recentInventory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-[#7C7267]">
                      Loading inventory records...
                    </td>
                  </tr>
                ) : (
                  metrics.recentInventory.map((item) => {
                    const isLowStock = item.stock <= 3;
                    return (
                      <tr key={item.id} className="hover:bg-[#FAF6F1]/50 transition-colors">
                        {/* Thumbnail & Title */}
                        <td className="py-3 px-5">
                          <div className="flex items-center gap-3">
                            <div className="relative w-[40px] h-[52px] rounded-lg overflow-hidden border border-[#EDE6DD] bg-[#FAF6F1] shrink-0">
                              <Image
                                src={item.images?.[0] || '/assets/images/categories/bridal-collection.jpg'}
                                alt={item.title}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 max-w-[240px]">
                              <p className="font-heading font-semibold text-[#1A1A1A] truncate text-xs">
                                {item.title}
                              </p>
                              <span className="text-[10px] text-[#7C7267] font-sans">
                                Silk Mark Certified
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* SKU */}
                        <td className="py-3 px-4 font-mono text-[11px] text-[#5C554D]">
                          {item.sku}
                        </td>

                        {/* Category Badge */}
                        <td className="py-3 px-4">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF6F1] border border-[#EDE6DD] text-[9.5px] font-heading font-bold uppercase tracking-wider text-[#5A0F1E]">
                            {item.category}
                          </span>
                        </td>

                        {/* Price */}
                        <td className="py-3 px-4 font-heading font-bold text-[#1A1A1A]">
                          {item.price}
                        </td>

                        {/* Stock */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                isLowStock
                                  ? 'bg-rose-500 animate-pulse'
                                  : 'bg-emerald-500'
                              }`}
                            />
                            <span
                              className={`font-semibold ${
                                isLowStock ? 'text-rose-600 font-bold' : 'text-[#1A1A1A]'
                              }`}
                            >
                              {item.stock} {item.stock === 1 ? 'unit' : 'units'}
                            </span>
                            {isLowStock && (
                              <span className="text-[9px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded border border-rose-200 uppercase font-bold tracking-wider">
                                Low
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Status Pill */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-heading font-bold uppercase tracking-wider ${
                              item.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-gray-100 text-gray-600 border border-gray-200'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="py-3 px-4 text-right">
                          <Link
                            href="/admin/products"
                            className="text-[11px] font-heading font-bold text-[#5A0F1E] hover:underline"
                          >
                            Edit
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
