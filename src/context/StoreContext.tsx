'use client';
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type { NewArrivalProduct } from '@/data/content';
import { getAllProducts } from '@/data/catalog';
import { setPendingCartAction } from '@/lib/pendingCart';
import { attachFlyToCartTracker, triggerFlyToCart } from '@/lib/flyToCart';
import { useRealtimeStorefront, RealtimeStockPayload } from '@/lib/useRealtime';
import { assetPath } from '@/lib/assetPath';

export interface CartItem {
  product: NewArrivalProduct;
  quantity: number;
}

export interface ToastMessage {
  id: string;
  type: 'cart' | 'wishlist';
  title: string;
  message: string;
  image?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  memberSince?: string;
}

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'CAD' | 'AUD';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rate: number; // 1 INR = rate Foreign Currency
  decimals: number;
}

export const CURRENCY_CONFIGS: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', rate: 1, decimals: 0 },
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', rate: 0.0118, decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', rate: 0.0109, decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', rate: 0.0093, decimals: 2 },
  AED: { code: 'AED', symbol: 'د.إ', label: 'AED (د.إ)', rate: 0.0433, decimals: 2 },
  SGD: { code: 'SGD', symbol: 'S$', label: 'SGD (S$)', rate: 0.0159, decimals: 2 },
  CAD: { code: 'CAD', symbol: 'C$', label: 'CAD (C$)', rate: 0.0162, decimals: 2 },
  AUD: { code: 'AUD', symbol: 'A$', label: 'AUD (A$)', rate: 0.0181, decimals: 2 },
};

interface StoreContextType {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  formatPrice: (inrAmountOrString: number | string) => string;
  formatEMI: (inrAmountOrString: number | string) => string;
  currentCurrencyConfig: CurrencyConfig;

  realtimeStock: Record<string, RealtimeStockPayload>;
  isRealtimeConnected: boolean;

  allAvailableProducts: NewArrivalProduct[];
  wishlist: string[];
  setWishlist: (wishlist: string[]) => void;
  toggleWishlist: (product: NewArrivalProduct) => void;
  isWishlisted: (productId: string) => boolean;
  wishlistCount: number;
  isWishlistDrawerOpen: boolean;
  openWishlistDrawer: () => void;
  closeWishlistDrawer: () => void;

  cart: CartItem[];
  addToCart: (product: NewArrivalProduct, quantity?: number) => void;
  handleAddToCartWithAuth: (
    product: NewArrivalProduct,
    quantity?: number,
    router?: { push: (url: string) => void; replace?: (url: string) => void }
  ) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  cartCount: number;
  cartSubtotal: number;

  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;

  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  isLoggedIn: boolean;
  login: (profile: UserProfile) => void;
  logout: () => void;

  isAccountModalOpen: boolean;
  openAccountModal: () => void;
  closeAccountModal: () => void;

  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const CURRENCY_STORAGE_KEY = 'snehalayaa_selected_currency';
const WISHLIST_STORAGE_KEY = 'snehalayaa_wishlist_ids';
const CART_STORAGE_KEY = 'snehalayaa_cart_items';
const USER_STORAGE_KEY = 'snehalayaa_user_session';

const INITIAL_DEFAULT_WISHLIST = ['kc-1', 'kc-3', 'na-2'];
const INITIAL_DEFAULT_CART: CartItem[] = [
  {
    product: {
      id: 'kc-1',
      badge: 'MASTERPIECE',
      tag: 'KORVAI WEAVE',
      eyebrow: 'TRADITIONAL MAYA BORDER TEMPLE KANCHIPURAM',
      title: 'Crimson Ikat Temple Maple Border Kanchipuram',
      description: 'Deep crimson canvas with authentic korvai border and dense gold rudraksha pallu.',
      price: '₹46,500',
      emi: '₹2,248/mo',
      category: 'KANCHIPURAM SILKS',
      image: assetPath('/assets/images/new-arrivals/crimson-ikat-pure-silk.webp'),
    },
    quantity: 1,
  },
  {
    product: {
      id: 'na-3',
      badge: 'MASTERPIECE',
      tag: 'KORVAI WEAVE',
      eyebrow: 'AUTHENTIC KORVAI TEMPLE BORDERS',
      title: 'Emerald Green Kanjivaram Temple Border Saree',
      description: 'Interlocked warp & weft with Mayil (peacock) & Yali motifs.',
      price: '₹42,000',
      emi: '₹2,030/mo',
      category: 'KANCHIPURAM SILKS',
      image: assetPath('/assets/images/new-arrivals/emerald-green-kanjivaram.webp'),
    },
    quantity: 1,
  },
];

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyCode>('INR');
  const [wishlist, setWishlist] = useState<string[]>(INITIAL_DEFAULT_WISHLIST);
  const [cart, setCart] = useState<CartItem[]>(INITIAL_DEFAULT_CART);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [adminProducts, setAdminProducts] = useState<NewArrivalProduct[]>([]);
  const [realtimeStock, setRealtimeStock] = useState<Record<string, RealtimeStockPayload>>({});

  // Real-time listener for customer storefront
  const { isConnected: isRealtimeConnected, lastStockUpdate, lastProductEvent } = useRealtimeStorefront(user?.email);

  // Handle live product catalog updates without page refresh
  useEffect(() => {
    if (!lastProductEvent) return;
    const { type, product } = lastProductEvent;
    if (!product) return;

    const prodId = product.id || product._id;
    const transformedProduct: NewArrivalProduct = {
      id: prodId,
      title: product.name || product.title || 'Pure Silk Saree',
      price: typeof product.price === 'number' ? `₹${product.price.toLocaleString('en-IN')}` : product.price,
      salePrice: product.salePrice ? (typeof product.salePrice === 'number' ? `₹${product.salePrice.toLocaleString('en-IN')}` : product.salePrice) : undefined,
      category: (product.category || 'KANCHIPURAM SILKS').toUpperCase(),
      image: assetPath(product.image || product.images?.[0] || '/assets/images/new-arrivals/crimson-ikat-pure-silk.webp'),
      description: product.description || '',
      tag: product.tag || 'HANDLOOM SILK',
      badge: product.stock <= 3 && product.stock > 0 ? 'ONLY FEW LEFT' : product.stock === 0 ? 'SOLD OUT' : 'NEW ARRIVAL',
      sku: product.sku,
      stock: product.stock,
      status: product.status || 'active',
    } as any;

    if (type === 'created') {
      setAdminProducts(prev => [transformedProduct, ...prev.filter(p => p.id !== prodId)]);
    } else if (type === 'updated') {
      setAdminProducts(prev => {
        const index = prev.findIndex(p => p.id === prodId || (p as any).sku === product.sku);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = { ...updated[index], ...transformedProduct };
          return updated;
        }
        return [transformedProduct, ...prev];
      });

      // Update cart item prices or title live if modified by admin
      setCart(prevCart =>
        prevCart.map(item => {
          if (item.product.id === prodId || (item.product as any).sku === product.sku) {
            return {
              ...item,
              product: {
                ...item.product,
                ...transformedProduct,
              },
            };
          }
          return item;
        })
      );
    } else if (type === 'deleted') {
      setAdminProducts(prev => prev.filter(p => p.id !== prodId && (p as any).sku !== product.sku));
    }
  }, [lastProductEvent]);

  useEffect(() => {
    if (lastStockUpdate) {
      const key = lastStockUpdate.sku || lastStockUpdate.productId;
      setRealtimeStock(prev => ({
        ...prev,
        [key]: lastStockUpdate,
        ...(lastStockUpdate.productId ? { [lastStockUpdate.productId]: lastStockUpdate } : {}),
      }));

      // If stock for an item in the cart drops below chosen quantity, show toast and auto-adjust (RULE 4)
      setCart(prevCart => {
        let changed = false;
        const adjusted = prevCart.map(item => {
          const itId = item.product.id;
          const itSku = (item.product as any).sku;
          const matches = itId === lastStockUpdate.productId || (itSku && itSku === lastStockUpdate.sku);

          if (matches) {
            const currentStock = lastStockUpdate.newStock;
            if (currentStock === 0) {
              changed = true;
              addToast({
                type: 'cart',
                title: 'Item Sold Out',
                message: `"${item.product.title}" just sold out and has been marked unavailable.`,
                image: item.product.image,
              });
              return null; // remove or mark
            } else if (item.quantity > currentStock) {
              changed = true;
              addToast({
                type: 'cart',
                title: 'Quantity Adjusted',
                message: `Only ${currentStock} unit(s) left of "${item.product.title}". Quantity adjusted.`,
                image: item.product.image,
              });
              return { ...item, quantity: currentStock };
            }
          }
          return item;
        }).filter((item): item is CartItem => item !== null);

        return changed ? adjusted : prevCart;
      });
    }
  }, [lastStockUpdate]);

  // Fetch dynamic products from admin store (with sessionStorage SWR cache for instant load)
  useEffect(() => {
    const CACHE_KEY = 'snehalayaa_products_cache_v1';
    const CACHE_TTL_MS = 120_000;
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products) && Date.now() - parsed.ts < CACHE_TTL_MS) {
          setAdminProducts(parsed.products);
        }
      }
    } catch {}

    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products && Array.isArray(data.products)) {
          setAdminProducts(data.products);
          try {
            sessionStorage.setItem(
              CACHE_KEY,
              JSON.stringify({ ts: Date.now(), products: data.products })
            );
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  // Merged universe of all available products (catalog + active admin products)
  const allAvailableProducts = useMemo(() => {
    const catalog = getAllProducts();
    const adminIds = new Set(adminProducts.map((p) => p.id));
    return [...adminProducts, ...catalog.filter((p) => !adminIds.has(p.id))];
  }, [adminProducts]);

  // Load persisted state only after mount so server and client first render match.
  useEffect(() => {
    try {
      const savedCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null;
      if (savedCurrency && CURRENCY_CONFIGS[savedCurrency]) setCurrencyState(savedCurrency);

      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        try {
          const parsedWishlist = JSON.parse(savedWishlist);
          if (Array.isArray(parsedWishlist)) setWishlist(parsedWishlist.filter((id) => typeof id === 'string'));
        } catch {}
      }

      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        try {
          const parsed = JSON.parse(savedCart);
          if (Array.isArray(parsed)) {
            const normalized: CartItem[] = parsed
              .map((item: any) => {
                if (!item) return null;
                // If wrapped in item.product
                if (item.product && item.product.id) {
                  return {
                    product: item.product,
                    quantity: typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1,
                  };
                }
                // If legacy flat product stored directly in cart array
                if (item.id && (item.price || item.title)) {
                  return {
                    product: item,
                    quantity: typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1,
                  };
                }
                return null;
              })
              .filter((item): item is CartItem => item !== null && !!item.product && !!item.product.id);
            setCart(normalized);
          }
        } catch {
          // ignore corrupted JSON
        }
      }

      const savedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch {}
      }
    } catch (e) {
      console.error('Failed reading saved store state', e);
    }
    setHydrated(true);
  }, []);

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isWishlistDrawerOpen, setIsWishlistDrawerOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const setCurrency = (code: CurrencyCode) => {
    if (CURRENCY_CONFIGS[code]) {
      setCurrencyState(code);
      try {
        localStorage.setItem(CURRENCY_STORAGE_KEY, code);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const currentCurrencyConfig = CURRENCY_CONFIGS[currency] || CURRENCY_CONFIGS.INR;

  const formatPrice = (inrAmountOrString: number | string): string => {
    let inrVal = 0;
    if (typeof inrAmountOrString === 'number') {
      inrVal = inrAmountOrString;
    } else {
      inrVal = parseInt(inrAmountOrString.replace(/[^0-9]/g, ''), 10) || 0;
    }

    const converted = inrVal * currentCurrencyConfig.rate;

    if (currentCurrencyConfig.code === 'INR') {
      return `₹${Math.round(converted).toLocaleString('en-IN')}`;
    }

    if (currentCurrencyConfig.decimals === 0) {
      return `${currentCurrencyConfig.symbol}${Math.round(converted).toLocaleString('en-US')}`;
    }

    return `${currentCurrencyConfig.symbol}${converted.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatEMI = (inrAmountOrString: number | string): string => {
    let inrVal = 0;
    if (typeof inrAmountOrString === 'number') {
      inrVal = inrAmountOrString;
    } else {
      inrVal = parseInt(inrAmountOrString.replace(/[^0-9]/g, ''), 10) || 0;
    }

    const converted = inrVal * currentCurrencyConfig.rate;

    if (currentCurrencyConfig.code === 'INR') {
      return `₹${Math.round(converted).toLocaleString('en-IN')}/mo`;
    }

    if (currentCurrencyConfig.decimals === 0) {
      return `${currentCurrencyConfig.symbol}${Math.round(converted).toLocaleString('en-US')}/mo`;
    }

    return `${currentCurrencyConfig.symbol}${converted.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}/mo`;
  };

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch (e) {
      console.error('Failed saving wishlist to localStorage', e);
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.error('Failed saving cart to localStorage', e);
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed saving user session to localStorage', e);
    }
  }, [user, hydrated]);

  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    const newToast: ToastMessage = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleWishlist = (product: NewArrivalProduct) => {
    const exists = wishlist.includes(product.id);
    if (exists) {
      setWishlist((prev) => prev.filter((id) => id !== product.id));
      addToast({
        type: 'wishlist',
        title: 'Removed from Wishlist',
        message: product.title,
        image: product.image,
      });
    } else {
      setWishlist((prev) => [...prev, product.id]);
      addToast({
        type: 'wishlist',
        title: 'Added to Wishlist ❤️',
        message: product.title,
        image: product.image,
      });
    }
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  useEffect(() => {
    attachFlyToCartTracker();
  }, []);

  const addToCart = (product: NewArrivalProduct, quantity = 1) => {
    if (!product || !product.id) return;
    attachFlyToCartTracker();
    triggerFlyToCart(product.image);
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => (item?.product?.id || (item as any)?.id) === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        const currentQty = typeof updated[existingIndex]?.quantity === 'number' ? updated[existingIndex].quantity : 1;
        updated[existingIndex] = {
          ...updated[existingIndex],
          product: updated[existingIndex]?.product || product,
          quantity: currentQty + quantity,
        };
        return updated;
      }
      return [...prev, { product, quantity }];
    });

    addToast({
      type: 'cart',
      title: 'Added to Shopping Bag ✨',
      message: `${product.title} (${product.price})`,
      image: product.image,
    });
  };

  const handleAddToCartWithAuth = (
    product: NewArrivalProduct,
    quantity = 1,
    router?: { push: (url: string) => void; replace?: (url: string) => void }
  ) => {
    if (!product || !product.id) return;

    // Check customer authentication state
    // 1. In memory state (user)
    // 2. Local storage session check
    let authenticated = !!user;
    if (!authenticated && typeof window !== 'undefined') {
      try {
        const storedCustomer = localStorage.getItem('snehalayaa_customer_user');
        const storedSession = localStorage.getItem(USER_STORAGE_KEY);
        if (storedCustomer || storedSession) {
          authenticated = true;
        }
      } catch {}
    }

    if (authenticated) {
      // Scenario 2: Customer is ALREADY logged in
      addToCart(product, quantity);
      if (router?.push) {
        router.push('/checkout');
      } else if (typeof window !== 'undefined') {
        window.location.href = '/checkout';
      }
    } else {
      // Scenario 1: Customer is NOT logged in
      setPendingCartAction(product, quantity, '/checkout');
      addToast({
        type: 'cart',
        title: 'Sign In Required',
        message: 'Please create an account or sign in to complete your handloom order.',
        image: product.image,
      });

      const redirectPath = `/signup?redirect=${encodeURIComponent('/checkout')}`;
      if (router?.push) {
        router.push(redirectPath);
      } else if (typeof window !== 'undefined') {
        window.location.href = redirectPath;
      }
    }
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => (item?.product?.id || (item as any)?.id) !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          const itemId = item?.product?.id || (item as any)?.id;
          if (itemId === productId) {
            const currentQty = typeof item.quantity === 'number' ? item.quantity : 1;
            const newQty = currentQty + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null && !!item.product)
    );
  };

  const clearCart = () => {
    setCart([]);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch (e) {
      console.error('Failed clearing cart from localStorage', e);
    }
  };

  const isInCart = (productId: string) =>
    cart.some((item) => (item?.product?.id || (item as any)?.id) === productId);

  const cartCount = cart.reduce((total, item) => total + (typeof item?.quantity === 'number' ? item.quantity : 1), 0);

  // Filter wishlist to only valid products available in catalog or admin store
  const validWishlistIds = useMemo(() => {
    const validIds = new Set(allAvailableProducts.map((p) => p.id));
    return wishlist.filter((id) => validIds.has(id));
  }, [wishlist, allAvailableProducts]);

  const wishlistCount = validWishlistIds.length;

  // Auto-prune dangling IDs when hydrated and products are available
  useEffect(() => {
    if (!hydrated || allAvailableProducts.length === 0) return;
    const validIds = new Set(allAvailableProducts.map((p) => p.id));
    const pruned = wishlist.filter((id) => validIds.has(id));
    if (pruned.length !== wishlist.length) {
      setWishlist(pruned);
    }
  }, [hydrated, allAvailableProducts, wishlist]);

  const cartSubtotal = cart.reduce((total, item) => {
    if (!item) return total;
    const prod = item.product || (item as any);
    if (!prod) return total;
    const priceStr = String(prod.price || '0');
    const rawPrice = parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || 0;
    const qty = typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1;
    return total + rawPrice * qty;
  }, 0);

  const login = (profile: UserProfile) => {
    setUser(profile);
    addToast({
      type: 'cart',
      title: `Welcome, ${profile.name}! 🌟`,
      message: 'You are now signed in to Snehalayaa Silks.',
    });
  };

  const logout = () => {
    setUser(null);
    addToast({
      type: 'cart',
      title: 'Logged Out',
      message: 'You have been safely signed out.',
    });
  };

  return (
    <StoreContext.Provider
      value={{
        currency,
        setCurrency,
        formatPrice,
        formatEMI,
        currentCurrencyConfig,
        realtimeStock,
        isRealtimeConnected,
        allAvailableProducts,
        wishlist,
        setWishlist,
        toggleWishlist,
        isWishlisted,
        wishlistCount,
        isWishlistDrawerOpen,
        openWishlistDrawer: () => setIsWishlistDrawerOpen(true),
        closeWishlistDrawer: () => setIsWishlistDrawerOpen(false),
        cart,
        addToCart,
        handleAddToCartWithAuth,
        removeFromCart,
        updateQuantity,
        clearCart,
        isInCart,
        cartCount,
        cartSubtotal,
        isCartDrawerOpen,
        openCartDrawer: () => setIsCartDrawerOpen(true),
        closeCartDrawer: () => setIsCartDrawerOpen(false),
        user,
        setUser,
        isLoggedIn: !!user,
        login,
        logout,
        isAccountModalOpen,
        openAccountModal: () => {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(
              new CustomEvent('snehalayaa:open-auth-portal', {
                detail: { tab: 'signin' },
              })
            );
          }
        },
        closeAccountModal: () => setIsAccountModalOpen(false),
        toasts,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
