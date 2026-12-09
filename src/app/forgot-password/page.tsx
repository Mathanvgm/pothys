'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, Loader2, Sparkles, KeyRound } from 'lucide-react';

export default function ForgotPasswordPage() {
  const { openAuthModal } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessInfo(null);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMessage(data.error || 'Failed to send password reset link.');
      } else {
        setSuccessInfo(data.message || 'Password reset link sent to your email.');
        if (data.resetUrl) {
          setDevResetUrl(data.resetUrl);
        }
      }
    } catch {
      setErrorMessage('Network error occurred. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#242220] font-sans antialiased">
      <Header />
      <main className="flex-grow flex items-center justify-center pt-32 pb-24 px-4 sm:px-6">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 border border-[#E5E0D8] shadow-xl relative overflow-hidden">
          {/* Decorative Gold Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#541420] via-[#B89746] to-[#541420]" />

          {/* Logo & Emblem */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#FAF5EC] border border-[#B89746]/40 flex items-center justify-center mb-4 shadow-2xs">
              <KeyRound className="w-8 h-8 text-[#541420] stroke-[1.7]" />
            </div>
            <span className="font-sans text-[11px] uppercase tracking-[0.25em] text-[#B89746] font-semibold block mb-1">
              Account Security
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-medium text-[#541420]">
              Forgot Password?
            </h1>
            <p className="font-sans text-xs text-[#766A64] mt-2 max-w-sm mx-auto leading-relaxed">
              Enter your registered Snehalayaa Silks email address, and we will send you a secure link to reset your account password.
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FBEAEA] border border-[#8E251A]/20 flex items-start gap-2.5 text-xs text-[#8E251A]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Success State */}
          {successInfo ? (
            <div className="space-y-5 text-center">
              <div className="p-4 rounded-2xl bg-[#EAF7EE] border border-[#2B7A4B]/30 text-left flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#2B7A4B] shrink-0 mt-0.5" />
                <div className="text-xs font-sans text-[#2B7A4B]">
                  <p className="font-semibold mb-1">Reset Instructions Dispatched</p>
                  <p>{successInfo}</p>
                </div>
              </div>

              {devResetUrl && (
                <div className="p-4 rounded-2xl bg-[#FAF5EC] border border-[#B89746]/40 text-left">
                  <span className="font-heading text-[11px] uppercase font-semibold text-[#541420] block mb-1">
                    Direct Reset Link:
                  </span>
                  <Link
                    href={devResetUrl}
                    className="font-mono text-xs text-[#8E251A] hover:underline break-all block"
                  >
                    Click here to reset your password &rarr;
                  </Link>
                </div>
              )}

              <div className="pt-2">
                <Link
                  href="/signin"
                  className="w-full py-3 rounded-full bg-[#541420] text-[#FAF8F5] font-heading text-xs uppercase tracking-wider font-medium hover:bg-[#681A28] transition-colors text-center block"
                >
                  Return to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block font-heading text-xs uppercase tracking-wider text-[#541420] font-semibold mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C827A]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. ananya@example.com"
                    autoComplete="email"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D5CEC4] bg-[#FAF8F5] text-sm text-[#2A2622] placeholder:text-gray-400 focus:outline-none focus:border-[#541420] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-[#541420] text-[#FAF8F5] font-heading text-xs uppercase tracking-wider font-semibold hover:bg-[#681A28] transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#E5C769]" />
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <span>Send Reset Link</span>
                )}
              </button>

              <div className="pt-3 border-t border-[#E5E0D8] text-center">
                <Link
                  href="/signin"
                  className="font-sans text-xs text-[#8E251A] hover:underline font-medium inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Remember password? Sign in</span>
                </Link>
              </div>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
