'use client';
import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Check,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getValidRedirect } from '@/lib/authRedirect';
import { getPendingCartAction } from '@/lib/pendingCart';

interface SignInFormProps {
  redirectUrl?: string;
  onSwitchTab?: (tab: 'signin' | 'signup') => void;
  onSuccess?: () => void;
}

export const SignInForm: React.FC<SignInFormProps> = ({ redirectUrl, onSwitchTab, onSuccess }) => {
  const router = useRouter();
  const { sendOtp, loginWithOtp, loginWithPassword, loginWithGoogle, isLoggedIn } = useAuth();

  const [signInMode, setSignInMode] = useState<'otp' | 'password'>('otp');

  // Sign In - OTP State
  const [otpPhone, setOtpPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  // Sign In - Password State
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);

  // Shared UX State
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<string | null>(null);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Compute effective redirect destination (prioritize pending cart checkout action if present)
  const pendingCart = typeof window !== 'undefined' ? getPendingCartAction() : null;
  const effectiveRedirect = redirectUrl || (pendingCart?.destination ? pendingCart.destination : undefined);
  const safeRedirect = getValidRedirect(effectiveRedirect, '/');

  // If already logged in, redirect
  useEffect(() => {
    if (isLoggedIn) {
      router.push(safeRedirect);
    }
  }, [isLoggedIn, safeRedirect, router]);

  // Resend OTP Countdown Timer
  useEffect(() => {
    if (otpCountdown <= 0) return;
    const timer = setInterval(() => {
      setOtpCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCountdown]);

  // Send OTP
  const handleSendOtpClick = async () => {
    const cleanPhone = otpPhone.replace(/[^0-9]/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMessage('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    const res = await sendOtp(cleanPhone);
    setLoading(false);

    if (!res.success) {
      setErrorMessage(res.error || 'Failed to send OTP.');
      return;
    }

    setOtpSent(true);
    setOtpCountdown(30);
    setSuccessInfo(res.message || 'OTP sent successfully!');
    if (res.devOtp) {
      setDevOtpHint(res.devOtp);
    }
    setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
  };

  const handleOtpDigitChange = (index: number, value: string) => {
    const char = value.replace(/[^0-9]/g, '').slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = char;
    setOtpDigits(newDigits);

    if (char && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    if (newDigits.every((d) => d !== '')) {
      executeOtpLogin(newDigits.join(''));
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
    if (pasted.length === 6) {
      const digits = pasted.split('');
      setOtpDigits(digits);
      executeOtpLogin(pasted);
    }
  };

  const executeOtpLogin = async (code: string) => {
    setLoading(true);
    setErrorMessage(null);
    const cleanPhone = otpPhone.replace(/[^0-9]/g, '').slice(-10);
    const res = await loginWithOtp(cleanPhone, code, keepSignedIn);
    setLoading(false);

    if (!res.success) {
      setErrorMessage(res.error || 'Invalid verification code.');
      return;
    }

    setSuccessInfo('Sign in successful! Redirecting...');
    setTimeout(() => {
      router.push(safeRedirect);
    }, 400);
  };

  const handleSignInWithPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInEmail || !signInPassword) {
      setErrorMessage('Please fill in both email and password.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    const res = await loginWithPassword(signInEmail, signInPassword, keepSignedIn);
    setLoading(false);

    if (!res.success) {
      setErrorMessage(res.error || 'Invalid email or password.');
      return;
    }

    setSuccessInfo('Sign in successful! Redirecting...');
    setTimeout(() => {
      router.push(safeRedirect);
    }, 400);
  };

  const handleGoogleSignInClick = async () => {
    setLoading(true);
    setErrorMessage(null);
    const res = await loginWithGoogle({
      email: 'ananya.ramachandran@gmail.com',
      name: 'Ananya Ramachandran',
    });
    setLoading(false);
    if (!res.success) {
      setErrorMessage(res.error || 'Google authentication failed.');
      return;
    }

    setSuccessInfo('Google sign-in successful! Redirecting...');
    setTimeout(() => {
      router.push(safeRedirect);
    }, 400);
  };

  const signupLink = redirectUrl
    ? `/signup?redirect=${encodeURIComponent(redirectUrl)}`
    : '/signup';

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div>
        {/* Screenshot-exact Heading */}
        <div className="mb-4">
          <p className="text-[10px] sm:text-[11px] font-heading font-semibold uppercase tracking-[0.2em] text-[#C9A24B] mb-1">
            WELCOME BACK
          </p>
          <h3 className="font-heading text-xl sm:text-2xl font-normal text-[#2A0610] tracking-wide mb-1">
            Sign in to your silk story
          </h3>
          <p className="text-xs text-[#766A64] font-sans">
            Use your mobile number to receive a one-time code.
          </p>
        </div>

        {/* Inline Alerts */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-[#5C1A2B]/10 border border-[#9E1B2C]/30 text-[#9E1B2C] text-xs flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </motion.div>
        )}

        {successInfo && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs flex items-start gap-2"
          >
            <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>{successInfo}</span>
          </motion.div>
        )}

        {/* Development Mode OTP Helper */}
        {devOtpHint && (
          <div className="mb-3 p-2 bg-[#F6EDD8] border border-[#B89746] rounded-lg text-[11px] text-[#5C1A2B] font-mono">
            <strong>Dev Hint:</strong> Your OTP code is <strong>{devOtpHint}</strong>
          </div>
        )}

        {signInMode === 'otp' ? (
          /* ==========================================
             MOBILE OTP FLOW
             ========================================== */
          <div className="space-y-5">
            <div>
              <label htmlFor="signin-mobile" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1.5 font-sans">
                Mobile Number <span className="text-[#9E1B2C]">*</span>
              </label>
              <div className="flex items-stretch gap-2.5 h-12">
                <div className="h-12 px-4 rounded-xl border border-[#DDD4C4] bg-[#F5EFE6] text-xs font-semibold text-[#5C1A2B] flex items-center justify-center shrink-0 select-none">
                  +91
                </div>
                <input
                  id="signin-mobile"
                  type="tel"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  value={otpPhone}
                  disabled={otpSent}
                  onChange={(e) => {
                    setOtpPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10));
                    setErrorMessage(null);
                  }}
                  className="flex-1 min-w-0 h-12 px-4 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors"
                />
                {!otpSent && (
                  <button
                    type="button"
                    onClick={handleSendOtpClick}
                    disabled={loading || otpPhone.length !== 10}
                    className="h-12 px-4 sm:px-5 rounded-xl bg-[#5C1A2B] hover:bg-[#681A28] disabled:opacity-45 text-[#FAF8F5] text-xs font-heading font-semibold uppercase tracking-wider transition-all duration-200 shrink-0 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin text-[#DFBD4F]" /> : <span>Send OTP</span>}
                  </button>
                )}
              </div>
            </div>

            {/* 6-Digit OTP Grid */}
            {otpSent && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="pt-1 space-y-3.5"
              >
                <div className="flex items-center justify-between text-xs text-[#59524B]">
                  <span>Enter 6-digit verification code</span>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpDigits(['', '', '', '', '', '']);
                    }}
                    className="text-xs text-[#5C1A2B] hover:underline cursor-pointer font-medium"
                  >
                    Change number
                  </button>
                </div>

                <div className="flex gap-2 justify-between">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      onPaste={handleOtpPaste}
                      className="w-10 sm:w-12 h-12 text-center text-lg font-bold rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-2 focus:ring-[#5C1A2B]/20 outline-none transition-all"
                      aria-label={`Digit ${idx + 1}`}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs">
                  {otpCountdown > 0 ? (
                    <span className="text-[#8C8479]">Resend OTP in {otpCountdown}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtpClick}
                      className="text-[#5C1A2B] font-semibold hover:underline cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => executeOtpLogin(otpDigits.join(''))}
                    disabled={loading || otpDigits.some((d) => d === '')}
                    className="h-11 px-5 rounded-xl bg-[#5C1A2B] hover:bg-[#681A28] disabled:opacity-45 text-[#FAF8F5] text-xs font-heading font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Verify &amp; Sign In</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* Mode Switcher - Centered */}
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  setSignInMode('password');
                  setErrorMessage(null);
                }}
                className="text-xs text-[#5C1A2B] hover:text-[#681A28] hover:underline font-sans cursor-pointer font-medium"
              >
                Use email &amp; password instead →
              </button>
            </div>
          </div>
        ) : (
          /* ==========================================
             EMAIL & PASSWORD FLOW
             ========================================== */
          <form onSubmit={handleSignInWithPassword} className="space-y-4">
            <div>
              <label htmlFor="signin-email" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1 font-sans">
                Email Address
              </label>
              <div className="relative">
                <input
                  id="signin-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="e.g., ananya@example.com"
                  value={signInEmail}
                  onChange={(e) => {
                    setSignInEmail(e.target.value);
                    setErrorMessage(null);
                  }}
                  className="w-full h-12 pl-10 pr-4 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors"
                />
                <Mail className="w-4 h-4 text-[#8C8479] absolute left-3.5 top-4" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="signin-password" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] font-sans">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-[#5C1A2B] hover:underline font-sans"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="signin-password"
                  type={showSignInPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={signInPassword}
                  onChange={(e) => {
                    setSignInPassword(e.target.value);
                    setErrorMessage(null);
                  }}
                  className="w-full h-12 pl-10 pr-10 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors"
                />
                <Lock className="w-4 h-4 text-[#8C8479] absolute left-3.5 top-4" />
                <button
                  type="button"
                  onClick={() => setShowSignInPassword(!showSignInPassword)}
                  className="absolute right-3.5 top-4 text-[#8C8479] hover:text-[#5C1A2B] cursor-pointer"
                  aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                >
                  {showSignInPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#5C1A2B] hover:bg-[#681A28] disabled:opacity-50 text-[#FAF8F5] text-xs font-heading font-semibold uppercase tracking-widest transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer mt-1"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#DFBD4F]" />
              ) : (
                <>
                  <span>Sign In to Snehalayaa</span>
                  <ArrowRight className="w-4 h-4 text-[#DFBD4F]" />
                </>
              )}
            </button>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setSignInMode('otp');
                  setErrorMessage(null);
                }}
                className="text-xs text-[#5C1A2B] hover:text-[#681A28] hover:underline font-sans cursor-pointer font-medium"
              >
                ← Use mobile number + OTP instead
              </button>
            </div>
          </form>
        )}

        {/* Keep Signed In Checkbox - Left-aligned */}
        <div className="flex items-center gap-2.5 pt-3 text-left">
          <input
            type="checkbox"
            id="keepSignedIn"
            checked={keepSignedIn}
            onChange={(e) => setKeepSignedIn(e.target.checked)}
            className="w-4 h-4 rounded text-[#5C1A2B] focus:ring-[#5C1A2B] border-[#DDD4C4] cursor-pointer shrink-0"
          />
          <label htmlFor="keepSignedIn" className="text-xs text-[#59524B] cursor-pointer select-none">
            Keep me signed in on this device
          </label>
        </div>

        {/* Divider: Equal Width Lines & Vertically Centered */}
        <div className="relative my-5 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E5DDD0]" />
          </div>
          <span className="relative bg-[#FAF8F5] px-4 text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-widest text-[#8C8479]">
            OR
          </span>
        </div>

        {/* Continue with Google - Full Width, h-12, Centered */}
        <button
          type="button"
          onClick={handleGoogleSignInClick}
          disabled={loading}
          className="w-full h-12 px-4 rounded-xl border border-[#DDD4C4] bg-white hover:bg-[#F5EFE6]/60 text-xs sm:text-sm font-sans font-medium text-[#242220] transition-colors flex items-center justify-center gap-3 cursor-pointer shadow-2xs hover:border-[#B89746]/60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* Switch to Sign Up - Centered */}
        <p className="text-center text-xs sm:text-[13px] text-[#59524B] pt-4">
          New to Snehalayaa?{' '}
          {onSwitchTab ? (
            <button
              type="button"
              onClick={() => onSwitchTab('signup')}
              className="text-[#5C1A2B] font-semibold hover:underline cursor-pointer bg-transparent border-0 p-0"
            >
              Create an account
            </button>
          ) : (
            <Link
              href={signupLink}
              className="text-[#5C1A2B] font-semibold hover:underline"
            >
              Create an account
            </Link>
          )}
        </p>
      </div>

      {/* Administrative Gateway Link at Footer - Centered with Equal Spacing */}
      {!onSwitchTab && (
        <div className="pt-4 mt-4 border-t border-[#E5DDD0] text-center shrink-0">
          <a
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-[10px] font-heading font-semibold uppercase tracking-[0.16em] text-[#8C8479] hover:text-[#5C1A2B] transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#5C1A2B]" />
            <span>Console Management Portal →</span>
          </a>
        </div>
      )}
    </div>
  );
};

export default SignInForm;
