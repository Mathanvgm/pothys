'use client';
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { CustomerUser } from '@/lib/customerAuth';
import { useStore } from '@/context/StoreContext';
import { getPendingCartAction, clearPendingCartAction } from '@/lib/pendingCart';

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  dob?: string;
  marketingConsent?: boolean;
  termsAccepted: boolean;
  address?: {
    type?: 'Home' | 'Work' | 'Other';
    recipientName?: string;
    recipientPhone?: string;
    addressLine1: string;
    addressLine2?: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    isDefault?: boolean;
  };
}

interface AuthContextType {
  user: CustomerUser | null;
  loading: boolean;
  isLoggedIn: boolean;
  isAuthModalOpen: boolean;
  authInitialTab: 'signin' | 'signup';
  openAuthModal: (tab?: 'signin' | 'signup') => void;
  closeAuthModal: () => void;
  sendOtp: (phone: string) => Promise<{
    success: boolean;
    message?: string;
    error?: string;
    devOtp?: string;
    remainingRequests?: number;
    locked?: boolean;
    remainingSeconds?: number;
  }>;
  loginWithOtp: (phone: string, otp: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  loginWithPassword: (email: string, pass: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  signup: (data: RegisterPayload) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (profile?: { email: string; name: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<CustomerUser>) => Promise<{ success: boolean; error?: string }>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { wishlist, setWishlist, setUser: setStoreUser, addToast, addToCart } = useStore();
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'signin' | 'signup'>('signin');

  // Verify active session on mount
  const checkSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
          setStoreUser({
            name: data.user.name,
            email: data.user.email,
            phone: data.user.phone,
            memberSince: data.user.memberSince,
          });
        }
      }
    } catch {
      // Offline / guest
    } finally {
      setLoading(false);
    }
  }, [setStoreUser]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const openAuthModal = (tab: 'signin' | 'signup' = 'signin') => {
    setAuthInitialTab(tab);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('snehalayaa:open-auth-portal', {
          detail: { tab },
        })
      );
    }
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  // Helper to handle login success & wishlist merge
  const handleAuthSuccess = (customer: CustomerUser, messageTitle = 'Welcome!') => {
    setUser(customer);
    setStoreUser({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      memberSince: customer.memberSince,
    });

    // Merge wishlist
    if (customer.wishlist && customer.wishlist.length > 0) {
      const merged = Array.from(new Set([...wishlist, ...customer.wishlist]));
      setWishlist(merged);
    }

    // Process pending cart item if user clicked "Add to Cart" prior to signup/login
    try {
      const pending = getPendingCartAction();
      if (pending && pending.product) {
        addToCart(pending.product, pending.quantity || 1);
        clearPendingCartAction();
      }
    } catch (e) {
      console.error('Error restoring pending cart action:', e);
    }

    addToast({
      type: 'cart',
      title: `${messageTitle} 🌟`,
      message: `Welcome to Snehalayaa Silks, ${customer.name.split(' ')[0]}!`,
    });

    closeAuthModal();
  };

  const sendOtp = async (phone: string) => {
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          success: false,
          error: data.error || 'Failed to send OTP',
          locked: data.locked,
          remainingSeconds: data.remainingSeconds,
        };
      }
      return {
        success: true,
        message: data.message,
        devOtp: data.devOtp,
        remainingRequests: data.remainingRequests,
      };
    } catch (e: any) {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const loginWithOtp = async (phone: string, otp: string, rememberMe = true) => {
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp, rememberMe, wishlist }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Verification failed.' };
      }
      handleAuthSuccess(data.user, 'Welcome back');
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const loginWithPassword = async (email: string, pass: string, rememberMe = true) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, rememberMe, wishlist }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Invalid credentials.' };
      }
      handleAuthSuccess(data.user, 'Welcome back');
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Network error. Please check your connection.' };
    }
  };

  const signup = async (payload: RegisterPayload) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, wishlist }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Could not complete registration.' };
      }
      handleAuthSuccess(data.user, 'Account Created');
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const loginWithGoogle = async (mockProfile?: { email: string; name: string }) => {
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: mockProfile?.email || 'ananya.ramachandran@gmail.com',
          name: mockProfile?.name || 'Ananya Ramachandran',
          wishlist,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Google sign-in failed.' };
      }
      handleAuthSuccess(data.user, 'Google Sign-In Successful');
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Google authentication error.' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setUser(null);
    setStoreUser(null);
    addToast({
      type: 'cart',
      title: 'Signed Out',
      message: 'You have been safely signed out from Snehalayaa Silks.',
    });
  };

  const updateProfile = async (payload: Partial<CustomerUser>) => {
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to update profile.' };
      }
      setUser(data.user);
      setStoreUser({
        name: data.user.name,
        email: data.user.email,
        phone: data.user.phone,
        memberSince: data.user.memberSince,
      });
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Network error.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isLoggedIn: !!user,
        isAuthModalOpen,
        authInitialTab,
        openAuthModal,
        closeAuthModal,
        sendOtp,
        loginWithOtp,
        loginWithPassword,
        signup,
        loginWithGoogle,
        logout,
        updateProfile,
        refreshUser: checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
