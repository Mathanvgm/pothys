'use client';
import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { Lock, Eye, EyeOff, Check, CheckCircle2, AlertCircle, Loader2, KeyRound } from 'lucide-react';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const emailParam = searchParams.get('email') || '';

  const { openAuthModal } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<string | null>(null);

  // Criteria
  const criteria = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
  };
  const strengthScore = Object.values(criteria).filter(Boolean).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMessage('Missing or invalid password reset token. Please request a new link.');
      return;
    }
    if (strengthScore < 3) {
      setErrorMessage('Please satisfy all password security requirements.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessInfo(null);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMessage(data.error || 'Failed to reset password. Link may have expired.');
      } else {
        setSuccessInfo(data.message || 'Your password has been successfully reset.');
      }
    } catch {
      setErrorMessage('Network error occurred. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 border border-[#E5E0D8] shadow-xl relative overflow-hidden">
      {/* Decorative Gold Bar */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#541420] via-[#B89746] to-[#541420]" />

      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#FAF5EC] border border-[#B89746]/40 flex items-center justify-center mb-4 shadow-2xs">
          <KeyRound className="w-8 h-8 text-[#541420] stroke-[1.7]" />
        </div>
        <span className="font-sans text-[11px] uppercase tracking-[0.25em] text-[#B89746] font-semibold block mb-1">
          Account Security
        </span>
        <h1 className="font-heading text-2xl sm:text-3xl font-medium text-[#541420]">
          Set New Password
        </h1>
        <p className="font-sans text-xs text-[#766A64] mt-2 max-w-sm mx-auto leading-relaxed">
          {emailParam
            ? `Choose a secure new password for ${emailParam}.`
            : 'Enter and confirm your new Snehalayaa Silks account password.'}
        </p>
      </div>

      {errorMessage && (
        <div className="mb-5 p-3.5 rounded-xl bg-[#FBEAEA] border border-[#8E251A]/20 flex items-start gap-2.5 text-xs text-[#8E251A]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successInfo ? (
        <div className="space-y-5 text-center">
          <div className="p-4 rounded-2xl bg-[#EAF7EE] border border-[#2B7A4B]/30 text-left flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#2B7A4B] shrink-0 mt-0.5" />
            <div className="text-xs font-sans text-[#2B7A4B]">
              <p className="font-semibold mb-1">Password Updated Successfully</p>
              <p>{successInfo}</p>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/signin"
              className="w-full py-3.5 rounded-full bg-[#541420] text-[#FAF8F5] font-heading text-xs uppercase tracking-wider font-semibold hover:bg-[#681A28] transition-colors block text-center"
            >
              Sign In with New Password
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* New Password */}
          <div>
            <label className="block font-heading text-xs uppercase tracking-wider text-[#541420] font-semibold mb-1.5">
              New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C827A]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                required
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-[#D5CEC4] bg-[#FAF8F5] text-sm text-[#2A2622] placeholder:text-gray-400 focus:outline-none focus:border-[#541420] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C827A] hover:text-[#541420]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Live Strength Meter */}
            {password && (
              <div className="mt-2.5 space-y-1.5">
                <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden flex gap-1">
                  <div
                    className={`h-full flex-1 transition-all rounded-full ${
                      strengthScore >= 1
                        ? strengthScore === 1
                          ? 'bg-amber-500'
                          : strengthScore === 2
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                        : 'bg-transparent'
                    }`}
                  />
                  <div
                    className={`h-full flex-1 transition-all rounded-full ${
                      strengthScore >= 2
                        ? strengthScore === 2
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                        : 'bg-transparent'
                    }`}
                  />
                  <div
                    className={`h-full flex-1 transition-all rounded-full ${
                      strengthScore >= 3 ? 'bg-emerald-600' : 'bg-transparent'
                    }`}
                  />
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[11px] font-sans text-gray-500">
                  <span className={`flex items-center gap-1 ${criteria.length ? 'text-[#2B7A4B] font-medium' : ''}`}>
                    <Check className={`w-3 h-3 ${criteria.length ? 'opacity-100' : 'opacity-30'}`} />
                    8+ chars
                  </span>
                  <span className={`flex items-center gap-1 ${criteria.uppercase ? 'text-[#2B7A4B] font-medium' : ''}`}>
                    <Check className={`w-3 h-3 ${criteria.uppercase ? 'opacity-100' : 'opacity-30'}`} />
                    1 uppercase
                  </span>
                  <span className={`flex items-center gap-1 ${criteria.number ? 'text-[#2B7A4B] font-medium' : ''}`}>
                    <Check className={`w-3 h-3 ${criteria.number ? 'opacity-100' : 'opacity-30'}`} />
                    1 number
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block font-heading text-xs uppercase tracking-wider text-[#541420] font-semibold mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C827A]" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                required
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-[#D5CEC4] bg-[#FAF8F5] text-sm text-[#2A2622] placeholder:text-gray-400 focus:outline-none focus:border-[#541420] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C827A] hover:text-[#541420]"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <span className="font-sans text-[11px] text-[#8E251A] mt-1 block">
                Passwords do not match.
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || strengthScore < 3 || password !== confirmPassword}
            className="w-full py-3.5 rounded-full bg-[#541420] text-[#FAF8F5] font-heading text-xs uppercase tracking-wider font-semibold hover:bg-[#681A28] transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#E5C769]" />
                <span>Updating Password...</span>
              </>
            ) : (
              <span>Update Password</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#242220] font-sans antialiased">
      <Header />
      <main className="flex-grow flex items-center justify-center pt-32 pb-24 px-4 sm:px-6">
        <Suspense
          fallback={
            <div className="w-full max-w-md bg-white rounded-3xl p-10 text-center border border-[#E5E0D8]">
              <Loader2 className="w-8 h-8 text-[#541420] animate-spin mx-auto mb-2" />
              <p className="font-heading text-sm text-[#541420]">Loading reset form...</p>
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
