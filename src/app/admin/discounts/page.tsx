'use client';
import React, { useState, useEffect } from 'react';
import { AdminLayout, adminToast } from '@/components/admin/AdminLayout';
import {
  Percent,
  Plus,
  Trash2,
  Calendar,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  Tag,
  Check,
} from 'lucide-react';
import type { AdminCoupon } from '@/lib/adminData';

export default function AdminDiscountsPage() {
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'flat'>('percentage');
  const [value, setValue] = useState<number | string>('');
  const [minOrderValue, setMinOrderValue] = useState<number | string>('');
  const [expiryDate, setExpiryDate] = useState('2026-12-31');
  const [submitting, setSubmitting] = useState(false);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/coupons');
      if (res.ok) {
        const json = await res.json();
        setCoupons(json.coupons || []);
      }
    } catch (e) {
      console.error('Failed to fetch coupons:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  // Handle Toggle Active/Inactive
  const handleToggleActive = async (coupon: AdminCoupon) => {
    const updatedStatus = !coupon.isActive;
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: coupon.id,
          isActive: updatedStatus,
        }),
      });

      if (res.ok) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === coupon.id ? { ...c, isActive: updatedStatus } : c))
        );
        adminToast.success(`Coupon ${coupon.code} is now ${updatedStatus ? 'ACTIVE' : 'INACTIVE'}`);
      } else {
        adminToast.error('Failed to toggle status');
      }
    } catch {
      adminToast.error('Network error updating coupon');
    }
  };

  // Handle Delete
  const handleDeleteCoupon = async (coupon: AdminCoupon) => {
    if (!window.confirm(`Delete coupon code "${coupon.code}"?`)) return;

    try {
      const res = await fetch(`/api/admin/coupons?id=${coupon.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
        adminToast.success(`Coupon ${coupon.code} deleted`);
      } else {
        adminToast.error('Delete failed');
      }
    } catch {
      adminToast.error('Error deleting coupon');
    }
  };

  // Create Coupon
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !value || !expiryDate) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          type,
          value,
          minOrderValue,
          expiryDate,
        }),
      });

      if (res.ok) {
        adminToast.success(`Voucher code "${code.toUpperCase()}" created`);
        setCode('');
        setValue('');
        setMinOrderValue('');
        fetchCoupons();
      } else {
        const data = await res.json();
        adminToast.error(data.error || 'Failed to create coupon');
      }
    } catch {
      adminToast.error('Network error creating coupon');
    } finally {
      setSubmitting(false);
    }
  };

  const activeCount = coupons.filter((c) => c.isActive).length;

  return (
    <AdminLayout activeCounts={{ discounts: activeCount }}>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-[24px] border border-[#EDE6DD] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[#5A0F1E]" />
              <span className="text-[10px] font-heading font-bold uppercase tracking-[0.14em] text-[#5A0F1E]">
                PROMOTIONAL STRATEGY
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-heading font-bold text-[#1A1A1A] tracking-tight">
              Coupons & Seasonal Incentives
            </h1>
            <p className="text-xs text-[#5C554D] mt-0.5">
              Generate percentage and flat promotional voucher codes for bridal and festive orders.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-heading font-bold bg-[#F8E7EA] text-[#5A0F1E] px-3 py-1.5 rounded-xl border border-[#5A0F1E]/20">
              {activeCount} Active Voucher{activeCount === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Coupon Card */}
          <div className="lg:col-span-1 bg-white rounded-[26px] border border-[#EDE6DD] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] h-fit">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <Plus className="w-4 h-4 stroke-[1.8]" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-[#1A1A1A]">
                  Generate Coupon Code
                </h3>
                <p className="text-[11px] text-[#7C7267]">Configured with min cart value</p>
              </div>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-4">
              {/* Code */}
              <div>
                <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                  Coupon Code *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. SNEHALAYAA15"
                    className="w-full pl-3.5 pr-20 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs font-mono font-bold uppercase tracking-wider text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setCode(`ROYAL${Math.floor(100 + Math.random() * 900)}`)}
                    className="absolute right-1.5 top-1.5 bottom-1.5 px-2.5 rounded-lg bg-[#FAF6F1] border border-[#EDE6DD] text-[10px] font-heading font-bold text-[#5A0F1E] hover:bg-[#F8E7EA]"
                  >
                    Generate
                  </button>
                </div>
              </div>

              {/* Type Switch */}
              <div>
                <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                  Discount Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setType('percentage')}
                    className={`py-2 px-3 rounded-xl border text-xs font-heading font-bold uppercase tracking-wider transition-all ${
                      type === 'percentage'
                        ? 'bg-[#5A0F1E] text-white border-[#5A0F1E]'
                        : 'bg-[#FAF6F1]/50 border-[#EDE6DD] text-[#5C554D]'
                    }`}
                  >
                    Percentage (%)
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('flat')}
                    className={`py-2 px-3 rounded-xl border text-xs font-heading font-bold uppercase tracking-wider transition-all ${
                      type === 'flat'
                        ? 'bg-[#5A0F1E] text-white border-[#5A0F1E]'
                        : 'bg-[#FAF6F1]/50 border-[#EDE6DD] text-[#5C554D]'
                    }`}
                  >
                    Flat Cash (₹)
                  </button>
                </div>
              </div>

              {/* Value */}
              <div>
                <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                  Discount Value {type === 'percentage' ? '(%)' : '(₹)'} *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={type === 'percentage' ? 90 : 100000}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder={type === 'percentage' ? '15' : '5000'}
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs font-bold text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                />
              </div>

              {/* Min Order Value */}
              <div>
                <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                  Minimum Order Value (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={minOrderValue}
                  onChange={(e) => setMinOrderValue(e.target.value)}
                  placeholder="e.g. 25000 (0 for no minimum)"
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                />
              </div>

              {/* Expiry Date */}
              <div>
                <label className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-[#5C554D] mb-1">
                  Expiration Date *
                </label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F1]/50 border border-[#EDE6DD] rounded-xl text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A0F1E] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-[#5A0F1E] hover:bg-[#430B16] text-white text-xs font-heading font-bold uppercase tracking-[0.08em] shadow-sm transition-all"
              >
                {submitting ? 'Generating...' : 'Activate Voucher Code'}
              </button>
            </form>
          </div>

          {/* Coupons List */}
          <div className="lg:col-span-2 bg-white rounded-[26px] border border-[#EDE6DD] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
            <div className="p-5 border-b border-[#EDE6DD]">
              <h3 className="font-heading font-bold text-sm text-[#1A1A1A]">
                Configured Promotional Codes
              </h3>
              <p className="text-xs text-[#7C7267] mt-0.5">
                Toggle active state instantly to pause or resume checkout redemptions
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF6F1]/70 border-b border-[#EDE6DD] text-[10px] font-heading uppercase tracking-[0.1em] text-[#5C554D]">
                  <tr>
                    <th className="py-3 px-5">Voucher Code</th>
                    <th className="py-3 px-4">Benefit</th>
                    <th className="py-3 px-4">Min. Order</th>
                    <th className="py-3 px-4">Expiry Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE6DD]/60">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-[#7C7267]">
                        Loading coupons...
                      </td>
                    </tr>
                  ) : coupons.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-[#7C7267]">
                        No discount vouchers configured yet.
                      </td>
                    </tr>
                  ) : (
                    coupons.map((c) => (
                      <tr key={c.id} className="hover:bg-[#FAF6F1]/40 transition-colors">
                        {/* Code */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-2">
                            <Tag className="w-3.5 h-3.5 text-[#5A0F1E]" />
                            <span className="font-mono font-bold text-xs text-[#1A1A1A] tracking-wider">
                              {c.code}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#7C7267] font-sans">
                            Used {c.usageCount} times
                          </span>
                        </td>

                        {/* Benefit */}
                        <td className="py-3.5 px-4 font-heading font-bold text-[#5A0F1E]">
                          {c.type === 'percentage' ? `${c.value}% OFF` : `₹${c.value.toLocaleString('en-IN')} FLAT OFF`}
                        </td>

                        {/* Min Order */}
                        <td className="py-3.5 px-4 text-[#5C554D]">
                          {c.minOrderValue > 0 ? `₹${c.minOrderValue.toLocaleString('en-IN')}` : 'No minimum'}
                        </td>

                        {/* Expiry */}
                        <td className="py-3.5 px-4 font-mono text-[11px] text-[#5C554D]">
                          {c.expiryDate}
                        </td>

                        {/* One-click Toggle */}
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(c)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-heading font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                              c.isActive
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                c.isActive ? 'bg-emerald-600' : 'bg-gray-400'
                              }`}
                            />
                            <span>{c.isActive ? 'Active' : 'Disabled'}</span>
                          </button>
                        </td>

                        {/* Delete */}
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteCoupon(c)}
                            className="p-1.5 rounded-lg text-[#5C554D] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete coupon"
                          >
                            <Trash2 className="w-4 h-4 stroke-[1.8]" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
