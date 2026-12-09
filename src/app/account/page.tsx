'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { io } from 'socket.io-client';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { getAllProducts } from '@/data/catalog';
import type { ISavedAddress, IUserOrder } from '@/models/User';
import type { NewArrivalProduct } from '@/data/content';
import {
  User,
  Package,
  Heart,
  MapPin,
  LogOut,
  ShieldCheck,
  Truck,
  Sparkles,
  Phone,
  Mail,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Plus,
  Trash2,
  Edit2,
  ShoppingBag,
  ArrowRight,
  Clock,
  ChevronRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';

function AccountContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as 'profile' | 'orders' | 'wishlist' | 'addresses') || 'profile';

  const { user, isLoggedIn, loading, logout, openAuthModal, updateProfile } = useAuth();
  const { wishlist, toggleWishlist, addToCart, handleAddToCartWithAuth, openCartDrawer, formatPrice } = useStore();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'wishlist' | 'addresses'>(initialTab);

  // Sync tab with URL search param
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['profile', 'orders', 'wishlist', 'addresses'].includes(tabParam)) {
      setActiveTab(tabParam as any);
    }
  }, [searchParams]);

  // Profile Form state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileDob, setProfileDob] = useState(user?.dob || '');
  const [marketingConsent, setMarketingConsent] = useState(user?.marketingConsent ?? true);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
      setProfileDob(user.dob || '');
      setMarketingConsent(user.marketingConsent ?? true);
    }
  }, [user]);

  // Address state
  const [addresses, setAddresses] = useState<ISavedAddress[]>(user?.addresses || []);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home' as 'Home' | 'Office' | 'Other',
    name: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '',
    isDefault: false,
  });

  useEffect(() => {
    if (user?.addresses) {
      setAddresses(user.addresses);
    }
  }, [user]);

  // Wishlist products
  const allProducts = getAllProducts();
  const wishlistedProducts = allProducts.filter((p) => wishlist.includes(p.id));
  // Live orders state synced with Express API & local storage
  const [apiOrders, setApiOrders] = useState<any[]>([]);
  const [localStoredOrders, setLocalStoredOrders] = useState<any[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('snehalayaa_user_orders');
      if (stored) {
        setLocalStoredOrders(JSON.parse(stored));
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!user?.email && !user?.id) return;
    const identifier = user.email || user.id;

    const fetchLiveOrders = async () => {
      try {
        const res = await fetch(`http://localhost:5001/api/orders/customer/${encodeURIComponent(identifier)}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setApiOrders(data);
          }
        }
      } catch {
        // offline resilient fallback
      }
    };
    fetchLiveOrders();

    const socket = io('http://localhost:5001', {
      query: { customerId: identifier },
      auth: { customerId: identifier },
      transports: ['websocket', 'polling'],
    });

    socket.on('order:statusUpdated', (updatedOrder: any) => {
      setApiOrders((prev) =>
        prev.map((o) => (o.id === updatedOrder.id || o.orderId === updatedOrder.orderId ? { ...o, ...updatedOrder } : o))
      );
    });

    socket.on('order:new', (newOrder: any) => {
      const isMine =
        newOrder.customerId === identifier ||
        newOrder.customerEmail?.toLowerCase() === identifier.toLowerCase() ||
        newOrder.customer?.customerId === identifier ||
        newOrder.customer?.email?.toLowerCase() === identifier.toLowerCase();

      if (isMine) {
        setApiOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id && o.orderId !== newOrder.orderId)]);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  // Merge live API orders with user session orders, locally placed orders, or demo orders
  const orders: any[] = apiOrders.length > 0
    ? apiOrders.map(o => ({
        id: o.id || o.orderId,
        orderNumber: o.orderId || o.id,
        date: o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent',
        total: o.orderBill?.total || o.bill?.total || 46500,
        status: o.orderStatus || 'Confirmed',
        trackingNumber: o.trackingNumber || 'BLUEDART-88291039',
        courier: o.courier || 'BlueDart Air Express',
        orderBill: o.orderBill || o.bill,
        customerAddress: o.customerAddress,
        items: (o.products || o.items || []).map((p: any) => ({
          productId: p.productId || 'kc-1',
          title: p.title,
          price: typeof p.price === 'number' ? `₹${p.price.toLocaleString('en-IN')}` : p.price,
          image: p.image || '/assets/images/new-arrivals/crimson-ikat-pure-silk.webp',
          quantity: p.quantity || 1,
        })),
      }))
    : localStoredOrders.length > 0
    ? localStoredOrders
    : user?.orders && user.orders.length > 0
    ? user.orders
    : [
        {
          id: 'ord-1092',
          orderNumber: 'SN-2026-9812',
          date: '2026-10-14',
          total: 46500,
          status: 'Delivered',
          trackingNumber: 'BLUEDART-88291039',
          courier: 'BlueDart Air Express',
          orderBill: {
            subtotal: 46500,
            discount: 0,
            tax: 0,
            shipping: 0,
            total: 46500,
            paymentMethod: 'UPI / Google Pay',
            paymentStatus: 'Paid',
          },
          items: [
            {
              productId: 'kc-1',
              title: 'Crimson Ikat Temple Maple Border Kanchipuram',
              price: '₹46,500',
              image: '/assets/images/new-arrivals/crimson-ikat-pure-silk.webp',
              quantity: 1,
            },
          ],
        },
        {
          id: 'ord-1085',
          orderNumber: 'SN-2026-7734',
          date: '2026-09-22',
          total: 42000,
          status: 'Dispatched',
          trackingNumber: 'DELHIVERY-55102941',
          courier: 'Delhivery Surface Premium',
          orderBill: {
            subtotal: 42000,
            discount: 0,
            tax: 0,
            shipping: 0,
            total: 42000,
            paymentMethod: 'Credit Card',
            paymentStatus: 'Paid',
          },
          items: [
            {
              productId: 'na-3',
              title: 'Emerald Green Kanjivaram Temple Border Saree',
              price: '₹42,000',
              image: '/assets/images/new-arrivals/emerald-green-kanjivaram.webp',
              quantity: 1,
            },
          ],
        },
      ];

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    await updateProfile({
      name: profileName,
      phone: profilePhone,
      dob: profileDob,
      marketingConsent,
    });
    setProfileSaving(false);
    setProfileSaveSuccess(true);
    setTimeout(() => setProfileSaveSuccess(false), 3500);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.addressLine1 || !newAddress.pincode) return;

    const created: ISavedAddress = {
      id: 'addr-' + Date.now(),
      label: newAddress.label,
      name: newAddress.name || user?.name || 'Customer',
      phone: newAddress.phone || user?.phone || '',
      addressLine1: newAddress.addressLine1,
      addressLine2: newAddress.addressLine2,
      city: newAddress.city,
      state: newAddress.state,
      pincode: newAddress.pincode,
      isDefault: addresses.length === 0 || newAddress.isDefault,
    };

    const updated = newAddress.isDefault
      ? [...addresses.map((a) => ({ ...a, isDefault: false })), created]
      : [...addresses, created];

    setAddresses(updated);
    updateProfile({ addresses: updated });
    setIsAddressModalOpen(false);
    setNewAddress({
      label: 'Home',
      name: user?.name || '',
      phone: user?.phone || '',
      addressLine1: '',
      addressLine2: '',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '',
      isDefault: false,
    });
  };

  const handleDeleteAddress = (id: string) => {
    const updated = addresses.filter((a) => a.id !== id);
    setAddresses(updated);
    updateProfile({ addresses: updated });
  };

  const handleSetDefaultAddress = (id: string) => {
    const updated = addresses.map((a) => ({
      ...a,
      isDefault: a.id === id,
    }));
    setAddresses(updated);
    updateProfile({ addresses: updated });
  };

  const userInitial = (user?.name?.trim()?.charAt(0) || user?.email?.charAt(0) || 'U').toUpperCase();

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center pt-24 pb-16">
        <Loader2 className="w-10 h-10 text-[#541420] animate-spin mb-4" />
        <p className="font-heading text-lg text-[#541420] tracking-wide">
          Entering Snehalayaa Silks Sanctuary...
        </p>
      </div>
    );
  }

  // Logged-out gate: redirect to /signin
  useEffect(() => {
    if (!loading && !isLoggedIn) {
      window.location.href = '/signin?redirect=/account';
    }
  }, [loading, isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center pt-32 pb-24 text-center px-4">
        <Loader2 className="w-10 h-10 text-[#541420] animate-spin mb-4" />
        <p className="font-heading text-xl text-[#541420] tracking-wide mb-2">
          Redirecting to Snehalayaa Sign In...
        </p>
        <p className="font-sans text-xs text-[#766A64] mb-4">
          Please sign in to access your personal details and heirloom orders.
        </p>
        <Link
          href="/signin?redirect=/account"
          className="px-6 py-2.5 rounded-full bg-[#541420] text-[#FAF8F5] font-heading text-xs tracking-wider uppercase hover:bg-[#681A28] transition-colors"
        >
          Sign In to Account
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-20">
      {/* Account Hero Banner */}
      <div className="bg-gradient-to-r from-[#FAF5EC] via-[#F6EFE3] to-[#FAF5EC] rounded-3xl p-6 sm:p-8 border border-[#E5E0D8] shadow-sm mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#541420] text-[#FAF8F5] border-2 border-[#B89746] font-heading font-medium text-2xl sm:text-3xl flex items-center justify-center shrink-0 shadow-md">
              {userInitial}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-sans text-[11px] uppercase tracking-[0.2em] font-semibold text-[#B89746] bg-[#B89746]/10 px-2.5 py-0.5 rounded-full border border-[#B89746]/30">
                  Silk Privilege Member
                </span>
                <span className="font-sans text-xs text-[#766A64]">
                  Member since {user?.memberSince || '2024'}
                </span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-medium text-[#541420]">
                Vanakkam, {user?.name || 'Patron'}
              </h1>
              <p className="font-sans text-xs sm:text-sm text-[#766A64]">
                {user?.email} • {user?.phone || '+91 registered'}
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              onClick={() => setActiveTab('orders')}
              className="bg-white/80 hover:bg-white px-4 py-2.5 rounded-2xl border border-[#E5E0D8] text-center transition-all cursor-pointer shadow-2xs hover:shadow-sm"
            >
              <span className="font-heading text-lg font-bold text-[#541420] block">
                {orders.length}
              </span>
              <span className="font-sans text-[11px] text-[#766A64]">Orders</span>
            </button>
            <button
              onClick={() => setActiveTab('wishlist')}
              className="bg-white/80 hover:bg-white px-4 py-2.5 rounded-2xl border border-[#E5E0D8] text-center transition-all cursor-pointer shadow-2xs hover:shadow-sm"
            >
              <span className="font-heading text-lg font-bold text-[#541420] block">
                {wishlist.length}
              </span>
              <span className="font-sans text-[11px] text-[#766A64]">Saved Sarees</span>
            </button>
            <button
              onClick={() => logout()}
              className="bg-white/80 hover:bg-[#FBEAEA] text-[#8E251A] px-4 py-2.5 rounded-2xl border border-[#E5E0D8] text-center transition-all cursor-pointer shadow-2xs flex items-center gap-1.5 font-sans text-xs font-semibold"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-[#E5E0D8] pb-px mb-8 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-5 py-3 font-heading text-sm tracking-wide transition-all border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-[#541420] text-[#541420] font-semibold'
              : 'border-transparent text-[#766A64] hover:text-[#541420]'
          }`}
        >
          <User className="w-4 h-4" />
          <span>My Profile</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-5 py-3 font-heading text-sm tracking-wide transition-all border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'orders'
              ? 'border-[#541420] text-[#541420] font-semibold'
              : 'border-transparent text-[#766A64] hover:text-[#541420]'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>My Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('wishlist')}
          className={`flex items-center gap-2 px-5 py-3 font-heading text-sm tracking-wide transition-all border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'wishlist'
              ? 'border-[#541420] text-[#541420] font-semibold'
              : 'border-transparent text-[#766A64] hover:text-[#541420]'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Wishlist ({wishlist.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('addresses')}
          className={`flex items-center gap-2 px-5 py-3 font-heading text-sm tracking-wide transition-all border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'addresses'
              ? 'border-[#541420] text-[#541420] font-semibold'
              : 'border-transparent text-[#766A64] hover:text-[#541420]'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Saved Addresses ({addresses.length})</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {/* ==========================================
            TAB 1: PROFILE
            ========================================== */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E0D8] shadow-xs">
              <h3 className="font-heading text-xl font-medium text-[#541420] mb-1">
                Personal Information
              </h3>
              <p className="font-sans text-xs text-[#766A64] mb-6">
                Manage your personal details for bespoke boutique communications and gifting.
              </p>

              {profileSaveSuccess && (
                <div className="mb-6 p-4 rounded-2xl bg-[#EAF7EE] border border-[#2B7A4B]/30 flex items-center gap-3 text-xs font-sans text-[#2B7A4B]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Your profile details have been successfully updated.</span>
                </div>
              )}

              <form onSubmit={handleProfileSave} className="space-y-5">
                <div>
                  <label className="block font-heading text-xs uppercase tracking-wider text-[#541420] font-semibold mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-[#D5CEC4] bg-[#FAF8F5] text-sm text-[#2A2622] focus:outline-none focus:border-[#541420]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-heading text-xs uppercase tracking-wider text-[#541420] font-semibold mb-1.5">
                      Email Address (Verified)
                    </label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="w-full px-4 py-3 rounded-xl border border-[#E5E0D8] bg-[#F2EDE4]/60 text-sm text-[#766A64] cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block font-heading text-xs uppercase tracking-wider text-[#541420] font-semibold mb-1.5">
                      Mobile Number
                    </label>
                    <div className="flex">
                      <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-[#D5CEC4] bg-[#F2EDE4] text-xs font-sans text-gray-700">
                        +91
                      </span>
                      <input
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        placeholder="10-digit number"
                        className="w-full px-4 py-3 rounded-r-xl border border-[#D5CEC4] bg-[#FAF8F5] text-sm text-[#2A2622] focus:outline-none focus:border-[#541420]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-heading text-xs uppercase tracking-wider text-[#541420] font-semibold mb-1.5">
                    Date of Birth / Anniversary
                  </label>
                  <input
                    type="date"
                    value={profileDob}
                    onChange={(e) => setProfileDob(e.target.value)}
                    className="w-full sm:w-1/2 px-4 py-3 rounded-xl border border-[#D5CEC4] bg-[#FAF8F5] text-sm text-[#2A2622] focus:outline-none focus:border-[#541420]"
                  />
                  <span className="block font-sans text-[11px] text-[#766A64] mt-1">
                    Receive celebratory gifts and private boutique previews on your special day.
                  </span>
                </div>

                <div className="pt-2">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={marketingConsent}
                      onChange={(e) => setMarketingConsent(e.target.checked)}
                      className="mt-0.5 rounded text-[#541420] focus:ring-[#541420] border-[#D5CEC4]"
                    />
                    <span className="font-sans text-xs text-[#59524B]">
                      Receive private notifications on WhatsApp &amp; Email about rare bridal weaves, festive previews, and boutique masterworks.
                    </span>
                  </label>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="px-8 py-3 rounded-full bg-[#541420] text-[#FAF8F5] font-heading font-medium tracking-wide hover:bg-[#681A28] transition-all shadow-sm cursor-pointer flex items-center gap-2"
                  >
                    {profileSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Sidebar Cards */}
            <div className="space-y-6">
              <div className="bg-[#FAF5EC] rounded-3xl p-6 border border-[#E5E0D8]">
                <span className="font-sans text-[10px] uppercase tracking-[0.2em] font-semibold text-[#B89746] block mb-1">
                  Heritage Privilege
                </span>
                <h4 className="font-heading text-lg font-medium text-[#541420] mb-2">
                  Heirloom Silk Tier
                </h4>
                <p className="font-sans text-xs text-[#766A64] mb-4">
                  As an esteemed Snehalayaa patron, you receive priority pit-loom custom color weaving and bespoke fall/pico finishes.
                </p>
                <div className="p-3 bg-white/80 rounded-2xl border border-[#E5E0D8] flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-[#B89746]" />
                  <div>
                    <span className="font-heading text-xs font-semibold text-[#2A2622] block">
                      Dedicated Stylist Concierge
                    </span>
                    <span className="font-sans text-[11px] text-[#766A64]">
                      WhatsApp +91 94440 28282
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-[#E5E0D8]">
                <h4 className="font-heading text-base font-semibold text-[#2A2622] mb-3">
                  Account Security
                </h4>
                <p className="font-sans text-xs text-[#766A64] mb-4">
                  Keep your Snehalayaa shopping account safe with encrypted one-time passwords.
                </p>
                <Link
                  href="/forgot-password"
                  className="font-sans text-xs text-[#8E251A] hover:underline font-medium block mb-2"
                >
                  Reset Account Password &rarr;
                </Link>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="font-sans text-xs text-[#8E251A] hover:underline font-medium block"
                >
                  Sign Out from this Device
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 2: ORDERS
            ========================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E0D8]">
                <Package className="w-12 h-12 text-[#B89746] mx-auto mb-3 stroke-[1.5]" />
                <h3 className="font-heading text-xl font-medium text-[#541420] mb-2">
                  No Heirloom Orders Yet
                </h3>
                <p className="font-sans text-xs text-[#766A64] max-w-md mx-auto mb-6">
                  Discover our pure Kanchipuram, Banarasi, and bridal silk collections woven by master artisans.
                </p>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#541420] text-[#FAF8F5] font-heading text-xs font-medium uppercase tracking-wider hover:bg-[#681A28] transition-colors"
                >
                  <span>Explore Heirloom Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl border border-[#E5E0D8] overflow-hidden shadow-xs"
                >
                  {/* Order Top Bar */}
                  <div className="bg-[#FAF5EC] px-6 py-4 border-b border-[#E5E0D8] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                      <div>
                        <span className="font-sans text-[10px] uppercase tracking-wider text-[#766A64] block">
                          Order Number
                        </span>
                        <span className="font-heading font-semibold text-sm text-[#2A2622]">
                          {order.orderNumber}
                        </span>
                      </div>
                      <div>
                        <span className="font-sans text-[10px] uppercase tracking-wider text-[#766A64] block">
                          Placed On
                        </span>
                        <span className="font-sans text-xs font-medium text-[#2A2622]">
                          {order.date}
                        </span>
                      </div>
                      <div>
                        <span className="font-sans text-[10px] uppercase tracking-wider text-[#766A64] block">
                          Total Amount
                        </span>
                        <span className="font-heading font-bold text-sm text-[#541420]">
                          {formatPrice(order.total)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full font-sans text-xs font-semibold ${
                          order.status === 'Delivered'
                            ? 'bg-[#EAF7EE] text-[#2B7A4B] border border-[#2B7A4B]/30'
                            : order.status === 'Dispatched'
                            ? 'bg-[#EBF3FE] text-[#1D58B5] border border-[#1D58B5]/30'
                            : 'bg-[#FFF8E6] text-[#A36B00] border border-[#A36B00]/30'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="p-6 divide-y divide-[#E5E0D8]/60">
                    {order.items.map((item: any, idx: number) => (
                      <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-20 rounded-xl overflow-hidden bg-gray-100 border border-[#E5E0D8] shrink-0 relative">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400">
                                Saree
                              </div>
                            )}
                          </div>
                          <div>
                            <span className="font-sans text-[10px] uppercase tracking-wider text-[#B89746] font-semibold block">
                              Pure Silk Handloom
                            </span>
                            <h4 className="font-heading text-sm sm:text-base font-medium text-[#2A2622]">
                              {item.title}
                            </h4>
                            <p className="font-sans text-xs text-[#766A64]">
                              Quantity: {item.quantity} • Free Fall &amp; Pico
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="font-heading font-bold text-sm text-[#541420] block">
                            {item.price}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Bill Breakdown */}
                  {order.orderBill && (
                    <div className="px-6 py-3 bg-[#FAF7F0] border-t border-[#E5E0D8] text-[11px] font-sans">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[#766A64]">
                        <div className="flex items-center gap-4">
                          <span>Subtotal: <strong className="text-[#2A2622]">{formatPrice(order.orderBill.subtotal || order.total)}</strong></span>
                          {order.orderBill.discount > 0 && (
                            <span className="text-[#2B7A4B]">Discount: -{formatPrice(order.orderBill.discount)}</span>
                          )}
                          <span>Tax / GST: <strong className="text-[#2A2622]">{order.orderBill.tax > 0 ? formatPrice(order.orderBill.tax) : 'Included'}</strong></span>
                          <span>Shipping: <strong className="text-[#2B7A4B]">FREE Express</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-white border border-[#D5CEC4] font-medium text-[#2A2622]">
                            {order.orderBill.paymentMethod || 'Online UPI'}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#EAF7EE] text-[#2B7A4B] font-semibold border border-[#2B7A4B]/30">
                            {order.orderBill.paymentStatus || 'Paid'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tracking & Actions Footer */}
                  <div className="px-6 py-3.5 bg-[#FAF8F5] border-t border-[#E5E0D8] flex flex-wrap items-center justify-between gap-3 text-xs font-sans text-[#766A64]">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#B89746]" />
                      <span>
                        Courier: <strong>{order.courier || 'BlueDart Air Express'}</strong>
                        {order.trackingNumber && (
                          <span className="ml-2 font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-[#D5CEC4]">
                            {order.trackingNumber}
                          </span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => alert(`Tracking package #${order.orderNumber}... Delivered via ${order.courier}`)}
                        className="text-[#541420] font-semibold hover:underline cursor-pointer"
                      >
                        Track Shipment
                      </button>
                      <span>•</span>
                      <a
                        href="/contact"
                        className="text-[#766A64] hover:text-[#541420] transition-colors"
                      >
                        Need Help?
                      </a>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ==========================================
            TAB 3: WISHLIST
            ========================================== */}
        {activeTab === 'wishlist' && (
          <div>
            {wishlistedProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E0D8]">
                <Heart className="w-12 h-12 text-[#8E251A] mx-auto mb-3 stroke-[1.5]" />
                <h3 className="font-heading text-xl font-medium text-[#541420] mb-2">
                  Your Wishlist is Empty
                </h3>
                <p className="font-sans text-xs text-[#766A64] max-w-md mx-auto mb-6">
                  Save your beloved weaves while browsing, and find them ready here whenever you are preparing for your celebrations.
                </p>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#541420] text-[#FAF8F5] font-heading text-xs font-medium uppercase tracking-wider hover:bg-[#681A28] transition-colors"
                >
                  <span>Browse Collections</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {wishlistedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl overflow-hidden border border-[#E5E0D8] group shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#8E251A] flex items-center justify-center shadow-xs cursor-pointer transition-colors"
                        title="Remove from wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="font-sans text-[10px] uppercase tracking-wider text-[#B89746] font-semibold block mb-1">
                          {product.eyebrow || 'Pure Handloom'}
                        </span>
                        <h4 className="font-heading text-sm font-semibold text-[#2A2622] line-clamp-2 mb-2">
                          {product.title}
                        </h4>
                        <p className="font-heading text-sm font-bold text-[#541420] mb-3">
                          {formatPrice(product.price)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-[#E5E0D8]/60">
                        <button
                          type="button"
                          onClick={() => {
                            handleAddToCartWithAuth(product, 1, router);
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-[#541420] text-[#FAF8F5] font-heading text-xs uppercase tracking-wider hover:bg-[#681A28] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </button>
                        <Link
                          href={`/product/${product.id}`}
                          className="p-2 rounded-xl bg-[#FAF8F5] text-[#2A2622] hover:bg-[#EFE8DC] transition-colors"
                          title="View Details"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==========================================
            TAB 4: ADDRESSES
            ========================================== */}
        {activeTab === 'addresses' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-heading text-xl font-medium text-[#541420]">
                  Saved Shipping Addresses
                </h3>
                <p className="font-sans text-xs text-[#766A64]">
                  Manage delivery addresses for seamless boutique checkout.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddressModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#541420] text-[#FAF8F5] font-heading text-xs uppercase tracking-wider hover:bg-[#681A28] transition-all cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Address</span>
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E0D8]">
                <MapPin className="w-12 h-12 text-[#B89746] mx-auto mb-3 stroke-[1.5]" />
                <h4 className="font-heading text-lg font-medium text-[#541420] mb-2">
                  No Saved Addresses
                </h4>
                <p className="font-sans text-xs text-[#766A64] mb-6">
                  Save your shipping address now to breeze through checkout next time.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAddressModalOpen(true)}
                  className="px-6 py-2.5 rounded-full bg-[#541420] text-[#FAF8F5] font-heading text-xs font-medium uppercase tracking-wider"
                >
                  Add Your Address
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`bg-white rounded-3xl p-6 border transition-all relative flex flex-col justify-between ${
                      addr.isDefault
                        ? 'border-[#541420] shadow-md ring-1 ring-[#541420]/20'
                        : 'border-[#E5E0D8] shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-sans text-[11px] font-bold uppercase tracking-wider bg-[#FAF5EC] text-[#541420] px-3 py-1 rounded-full border border-[#D5CEC4]">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-[#2B7A4B] bg-[#EAF7EE] px-2.5 py-0.5 rounded-full border border-[#2B7A4B]/30">
                            Default Address
                          </span>
                        )}
                      </div>

                      <h4 className="font-heading text-base font-semibold text-[#2A2622] mb-1">
                        {addr.name}
                      </h4>
                      <p className="font-sans text-xs text-[#766A64] mb-3">
                        {addr.phone}
                      </p>

                      <div className="font-sans text-xs text-[#59524B] leading-relaxed mb-4">
                        <p>{addr.addressLine1}</p>
                        {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                        <p>
                          {addr.city}, {addr.state} — {addr.pincode}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E5E0D8] flex items-center justify-between gap-2 text-xs font-sans">
                      {!addr.isDefault ? (
                        <button
                          type="button"
                          onClick={() => handleSetDefaultAddress(addr.id)}
                          className="text-[#541420] hover:underline font-medium cursor-pointer"
                        >
                          Make Default
                        </button>
                      ) : (
                        <span className="text-[#2B7A4B] font-medium text-[11px] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Primary
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="text-[#8E251A] hover:bg-red-50 p-1.5 rounded-lg transition-colors cursor-pointer"
                        title="Delete address"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Address Modal */}
            {isAddressModalOpen && (
              <div className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-[#FAF8F5] rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-[#E5E0D8] shadow-2xl relative max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between pb-4 border-b border-[#E5E0D8] mb-5">
                    <h3 className="font-heading text-xl font-medium text-[#541420]">
                      Add Delivery Address
                    </h3>
                    <button
                      onClick={() => setIsAddressModalOpen(false)}
                      className="p-1 rounded-full hover:bg-gray-200 text-gray-500"
                    >
                      &times;
                    </button>
                  </div>

                  <form onSubmit={handleAddAddress} className="space-y-4 text-xs font-sans">
                    <div className="flex gap-2">
                      {(['Home', 'Office', 'Other'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setNewAddress({ ...newAddress, label: type })}
                          className={`flex-1 py-2 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                            newAddress.label === type
                              ? 'bg-[#541420] text-[#FAF8F5] border-[#541420]'
                              : 'bg-white text-[#2A2622] border-[#D5CEC4]'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[#541420] font-semibold mb-1">Recipient Name</label>
                        <input
                          type="text"
                          required
                          value={newAddress.name}
                          onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D5CEC4] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[#541420] font-semibold mb-1">Phone Number</label>
                        <input
                          type="tel"
                          required
                          value={newAddress.phone}
                          onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D5CEC4] bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[#541420] font-semibold mb-1">Flat / House No. / Building</label>
                      <input
                        type="text"
                        required
                        value={newAddress.addressLine1}
                        onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[#D5CEC4] bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[#541420] font-semibold mb-1">Street / Area / Landmark</label>
                      <input
                        type="text"
                        value={newAddress.addressLine2}
                        onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[#D5CEC4] bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[#541420] font-semibold mb-1">City</label>
                        <input
                          type="text"
                          required
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D5CEC4] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[#541420] font-semibold mb-1">State</label>
                        <input
                          type="text"
                          required
                          value={newAddress.state}
                          onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D5CEC4] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[#541420] font-semibold mb-1">PIN Code</label>
                        <input
                          type="text"
                          required
                          value={newAddress.pincode}
                          onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D5CEC4] bg-white"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={newAddress.isDefault}
                        onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                        className="rounded text-[#541420] focus:ring-[#541420]"
                      />
                      <span>Make this my default shipping address</span>
                    </label>

                    <div className="pt-4 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setIsAddressModalOpen(false)}
                        className="px-5 py-2.5 rounded-full border border-[#D5CEC4] text-gray-700 hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-full bg-[#541420] text-[#FAF8F5] font-medium hover:bg-[#681A28]"
                      >
                        Save Address
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#242220] font-sans antialiased">
      <Header />
      <main className="flex-grow">
        <Suspense
          fallback={
            <div className="min-h-[70vh] flex flex-col items-center justify-center pt-24 pb-16">
              <Loader2 className="w-10 h-10 text-[#541420] animate-spin mb-4" />
              <p className="font-heading text-lg text-[#541420] tracking-wide">
                Loading Account Sanctuary...
              </p>
            </div>
          }
        >
          <AccountContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
