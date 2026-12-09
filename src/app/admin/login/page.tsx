'use client';
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { AdminIntro } from '@/components/admin/AdminIntro';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/admin/dashboard';

  const [identifier, setIdentifier] = useState('admin@snehalayaasilks.com');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);

  // Rate Limiting Lockout State
  const [isLocked, setIsLocked] = useState(false);
  const [lockCountdown, setLockCountdown] = useState(0);

  // Check if session already exists on load
  useEffect(() => {
    async function checkExistingSession() {
      try {
        const res = await fetch('/api/admin/me');
        if (res.ok) {
          router.replace(redirectTarget);
        }
      } catch {
        // Not authenticated
      }
    }
    checkExistingSession();
  }, [router, redirectTarget]);

  // Countdown timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLocked && lockCountdown > 0) {
      timer = setInterval(() => {
        setLockCountdown((prev) => {
          if (prev <= 1) {
            setIsLocked(false);
            setErrorMsg('');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isLocked, lockCountdown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, rememberMe }),
      });

      if (res.status === 404 || !res.ok) {
        // Fallback for static Netlify Drop deployment where /api/admin/login is not a server endpoint
        const idClean = identifier.toLowerCase().trim();
        if (
          (idClean === 'admin' || idClean === 'admin@snehalayaasilks.com') &&
          password === 'admin123'
        ) {
          document.cookie = `admin_session=mock-admin-session; path=/; max-age=${30 * 86400}; SameSite=Lax`;
          localStorage.setItem(
            'admin_user',
            JSON.stringify({
              id: 'admin-001',
              username: 'admin',
              email: 'admin@snehalayaasilks.com',
              name: 'Snehalayaa Concierge',
              role: 'SUPER ADMIN',
            })
          );
          router.replace(redirectTarget);
          router.refresh();
          return;
        }

        if (res.status === 404) {
          setErrorMsg('Invalid credentials. Use admin / admin123');
          setLoading(false);
          return;
        }
      }

      const data = await res.json();

      if (res.status === 429) {
        setIsLocked(true);
        setLockCountdown(data.remainingSeconds || 900);
        setErrorMsg(data.error || 'Too many attempts. Account locked.');
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setErrorMsg(data.error || 'Invalid credentials.');
        if (data.attemptsLeft !== undefined) {
          setAttemptsLeft(data.attemptsLeft);
        }
        setLoading(false);
        return;
      }

      // Successful login
      router.replace(redirectTarget);
      router.refresh();
    } catch (err: any) {
      const idClean = identifier.toLowerCase().trim();
      if (
        (idClean === 'admin' || idClean === 'admin@snehalayaasilks.com') &&
        password === 'admin123'
      ) {
        document.cookie = `admin_session=mock-admin-session; path=/; max-age=${30 * 86400}; SameSite=Lax`;
        localStorage.setItem(
          'admin_user',
          JSON.stringify({
            id: 'admin-001',
            username: 'admin',
            email: 'admin@snehalayaasilks.com',
            name: 'Snehalayaa Concierge',
            role: 'SUPER ADMIN',
          })
        );
        router.replace(redirectTarget);
        router.refresh();
        return;
      }
      setErrorMsg('An unexpected network error occurred. Please try again.');
      setLoading(false);
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#FAF6F0_0%,_#F3EDE3_100%)] flex flex-col justify-center items-center p-4 sm:p-6 select-none relative overflow-hidden">
      {/* Subtle luxury ambient decorative gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[#E5C769]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-[#5A0F1E]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Luxury Login Card */}
      <div className="relative w-full max-w-[460px] bg-white rounded-[28px] border border-[#E7DFD5] p-8 sm:p-10 shadow-[0_20px_50px_-10px_rgba(74,10,20,0.08),0_1px_3px_rgba(0,0,0,0.02)] z-10 overflow-hidden">
        {/* Subtle Gold Shimmer Top Accent Line */}
        <div className="absolute top-0 left-10 right-10 h-[2px] bg-gradient-to-r from-transparent via-[#E5C769]/60 to-transparent" />

        {/* Centered Brand Presentation */}
        <div className="flex flex-col items-center text-center mb-8">
          {/* Logo */}
          <Link
            href="/"
            className="group flex flex-col items-center mb-4 focus:outline-none"
            title="Return to Snehalayaa Silks"
          >
            <div className="transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/assets/images/snehalayaa-logo.png"
                alt="Snehalayaa Silks"
                width={220}
                height={55}
                className="h-10 sm:h-11 w-auto object-contain"
                priority
              />
            </div>
          </Link>

          {/* Admin Suite Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FAF6F1] border border-[#E7DFD5] shadow-xs mb-3.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5A0F1E] animate-pulse" />
            <span className="text-[9.5px] font-heading font-bold uppercase tracking-[0.16em] text-[#5A0F1E]">
              Console Admin Portal
            </span>
          </div>

          {/* Page Heading & Editorial Subtitle */}
          <h1 className="font-serif text-2xl sm:text-[26px] font-normal text-[#1A1A1A] tracking-tight">
            Executive Sign In
          </h1>
          <p className="text-xs text-[#70685F] mt-1.5 font-sans max-w-[320px] leading-relaxed">
            Secure authentication for Snehalayaa catalog management
          </p>
        </div>

        {/* Rate Limiting Lockout Banner */}
        {isLocked && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-3 animate-in fade-in">
            <Clock className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-heading font-bold uppercase tracking-wider text-[11px]">
                Rate Limit Protocol Active
              </div>
              <p className="mt-1 leading-relaxed text-[11px]">
                Maximum attempts reached. System locked for security. Cooldown expires in:{' '}
                <strong className="font-mono font-bold text-rose-900">
                  {formatCountdown(lockCountdown)}
                </strong>
              </p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {!isLocked && errorMsg && (
          <div className="mb-6 p-3.5 rounded-2xl bg-[#F8E7EA] border border-[#5A0F1E]/20 text-[#5A0F1E] text-xs flex items-start gap-2.5 animate-in fade-in">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#5A0F1E]" />
            <div className="flex-1 text-[11px] font-medium leading-relaxed">
              {errorMsg}
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email / Username Field */}
          <div>
            <label className="block text-[10.5px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D] mb-1.5">
              Email or Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8A8175]">
                <Mail className="w-4 h-4 stroke-[1.8]" />
              </div>
              <input
                type="text"
                disabled={isLocked || loading}
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@snehalayaasilks.com"
                className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF7F2] hover:bg-[#F7F3EC] border border-[#E5DDD0] rounded-xl text-xs font-sans text-[#1A1A1A] placeholder-[#8A8175]/60 focus:outline-none focus:border-[#5A0F1E] focus:bg-white focus:ring-2 focus:ring-[#5A0F1E]/15 transition-all disabled:opacity-50"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10.5px] font-heading font-bold uppercase tracking-[0.12em] text-[#5C554D]">
                Password
              </label>
              <span className="inline-flex items-center gap-1 text-[9.5px] text-[#70685F] bg-[#FAF7F2] border border-[#E7DFD5] px-2 py-0.5 rounded-md font-mono">
                <span className="text-[#8A8175]">Default:</span>
                <span className="font-semibold text-[#5A0F1E]">admin123</span>
              </span>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8A8175]">
                <Lock className="w-4 h-4 stroke-[1.8]" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                disabled={isLocked || loading}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-[#FAF7F2] hover:bg-[#F7F3EC] border border-[#E5DDD0] rounded-xl text-xs font-sans text-[#1A1A1A] placeholder-[#8A8175]/60 focus:outline-none focus:border-[#5A0F1E] focus:bg-white focus:ring-2 focus:ring-[#5A0F1E]/15 transition-all disabled:opacity-50 font-mono text-sm tracking-widest"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#8A8175] hover:text-[#5A0F1E] transition-colors cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4 stroke-[1.8]" />
                ) : (
                  <Eye className="w-4 h-4 stroke-[1.8]" />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center justify-between pt-0.5">
            <label className="flex items-center gap-2.5 cursor-pointer select-none group">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isLocked || loading}
                className="w-4 h-4 rounded border-[#D5CEC4] text-[#5A0F1E] focus:ring-[#5A0F1E] cursor-pointer accent-[#5A0F1E]"
              />
              <span className="text-xs text-[#5C554D] group-hover:text-[#1A1A1A] transition-colors font-medium">
                Keep session active for 30 days
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLocked || loading}
            className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#5A0F1E] hover:bg-[#430B16] text-[#FAF7F2] font-heading font-bold text-xs uppercase tracking-[0.14em] shadow-[0_4px_16px_rgba(90,15,30,0.22)] hover:shadow-[0_6px_22px_rgba(90,15,30,0.32)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Access Console</span>
                <ArrowRight className="w-4 h-4 text-[#E5C769] group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Certified Gateway Hallmark */}
        <div className="mt-7 pt-5 border-t border-[#EFE8DC] text-center">
          <div className="inline-flex items-center justify-center gap-2 text-[11px] text-[#70685F]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span className="tracking-wide">Govt. Certified Silk Mark Administrative Gateway</span>
          </div>
        </div>
      </div>

      {/* Return to Storefront */}
      <div className="mt-8 text-center z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-[#5C554D] hover:text-[#5A0F1E] font-heading font-medium tracking-[0.1em] uppercase transition-colors group"
        >
          <span className="transition-transform group-hover:-translate-x-1">←</span>
          <span>Return to Snehalayaa Silks Storefront</span>
        </Link>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  const [showIntro, setShowIntro] = useState<boolean>(true);

  useEffect(() => {
    try {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const forceIntro = search.includes('intro=true');
      const isFailedLogin = search.includes('error') || search.includes('locked');
      const hasSeenIntro = sessionStorage.getItem('snehalayaa_admin_intro_seen') === 'true';

      if (forceIntro) {
        setShowIntro(true);
      } else if (hasSeenIntro || isFailedLogin) {
        setShowIntro(false);
      } else {
        setShowIntro(true);
      }
    } catch {
      setShowIntro(false);
    }
  }, []);

  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#FAF6F0]" />}>
      {showIntro && (
        <AdminIntro onComplete={() => setShowIntro(false)} />
      )}
      <AdminLoginForm />
    </React.Suspense>
  );
}
