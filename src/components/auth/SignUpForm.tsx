'use client';
import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Calendar,
  MapPin,
  Building2,
  Compass,
  Home,
  Navigation,
  Check,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getValidRedirect } from '@/lib/authRedirect';
import { getPendingCartAction } from '@/lib/pendingCart';

const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

interface SignUpFormProps {
  redirectUrl?: string;
  onSwitchTab?: (tab: 'signin' | 'signup') => void;
  onSuccess?: () => void;
}

export const SignUpForm: React.FC<SignUpFormProps> = ({ redirectUrl, onSwitchTab, onSuccess }) => {
  const router = useRouter();
  const { signup, loginWithGoogle, isLoggedIn } = useAuth();

  const [signUpStep, setSignUpStep] = useState<1 | 2>(1);

  // Step 1: Your Details
  const [signUpName, setSignUpName] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [signUpDob, setSignUpDob] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [marketingConsent, setMarketingConsent] = useState(false);

  // Step 2: Delivery Address
  const [addressType, setAddressType] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [landmark, setLandmark] = useState('');
  const [isDefaultAddress, setIsDefaultAddress] = useState(true);

  // Pincode lookup status
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeStatus, setPincodeStatus] = useState<'idle' | 'loading' | 'success' | 'not_found'>('idle');
  const [pincodeMessage, setPincodeMessage] = useState<string | null>(null);

  // Shared state
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successInfo, setSuccessInfo] = useState<string | null>(null);

  const clearFieldError = (fieldName: string) => {
    setFieldErrors(prev => {
      if (!prev[fieldName]) return prev;
      const updated = { ...prev };
      delete updated[fieldName];
      return updated;
    });
    setErrorMessage(null);
  };

  const step1FirstInputRef = useRef<HTMLInputElement>(null);
  const step2FirstInputRef = useRef<HTMLInputElement>(null);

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

  // Focus management
  useEffect(() => {
    if (signUpStep === 1) {
      setTimeout(() => step1FirstInputRef.current?.focus(), 150);
    } else if (signUpStep === 2) {
      setTimeout(() => step2FirstInputRef.current?.focus(), 180);
    }
  }, [signUpStep]);

  // Password Strength Calculation
  const passwordCriteria = {
    length: signUpPassword.length >= 8,
    uppercase: /[A-Z]/.test(signUpPassword),
    number: /[0-9]/.test(signUpPassword),
  };
  const passwordStrengthScore = Object.values(passwordCriteria).filter(Boolean).length;

  const validateStep1 = () => {
    const errors: Record<string, string> = {};

    if (!signUpName || signUpName.trim().length < 2) {
      errors.name = 'Please enter your full name (at least 2 characters).';
    }

    const cleanPhone = signUpPhone.replace(/[^0-9]/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      errors.phone = 'Please enter a valid 10-digit Indian mobile number.';
    }

    if (!signUpEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signUpEmail.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!signUpPassword || passwordStrengthScore < 3) {
      errors.password = 'Password must be at least 8 characters with 1 uppercase letter and 1 number.';
    }

    if (!signUpConfirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (signUpPassword !== signUpConfirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (signUpDob) {
      const selectedDate = new Date(signUpDob);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate > today) {
        errors.dob = 'Birthday cannot be in the future.';
      }
    }

    if (!termsAccepted) {
      errors.terms = 'Please accept the Terms & Conditions and Privacy Policy.';
    }

    setFieldErrors(errors);

    const firstError = Object.values(errors)[0];
    if (firstError) {
      setErrorMessage(firstError);
      return false;
    }

    setErrorMessage(null);
    return true;
  };

  const handleContinueToAddress = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validateStep1()) return;

    if (!recipientName) {
      setRecipientName(signUpName.trim());
    }
    if (!recipientPhone) {
      setRecipientPhone(signUpPhone.trim());
    }

    setSignUpStep(2);
  };

  const handleGoogleSignUpClick = async () => {
    setLoading(true);
    setErrorMessage(null);
    const demoGoogleName = 'Ananya Ramachandran';
    const demoGoogleEmail = 'ananya.google@example.com';

    setSignUpName(demoGoogleName);
    setSignUpEmail(demoGoogleEmail);
    if (!signUpPhone) setSignUpPhone('9876543210');
    setSignUpPassword('GoogleAuthPass123');
    setSignUpConfirmPassword('GoogleAuthPass123');
    setTermsAccepted(true);

    setRecipientName(demoGoogleName);
    if (!recipientPhone) setRecipientPhone('9876543210');

    setLoading(false);
    setSignUpStep(2);
  };

  const handlePincodeChange = async (val: string) => {
    const cleanPin = val.replace(/[^0-9]/g, '').slice(0, 6);
    setPincode(cleanPin);
    setErrorMessage(null);

    if (cleanPin.length === 6) {
      if (cleanPin[0] === '0') {
        setPincodeStatus('not_found');
        setPincodeMessage('Indian postal codes cannot begin with 0.');
        return;
      }

      setPincodeLoading(true);
      setPincodeStatus('loading');
      setPincodeMessage('Verifying pincode with India Post directory...');

      try {
        let matchedCity = '';
        let matchedState = '';

        try {
          const directRes = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`);
          if (directRes.ok) {
            const data = await directRes.json();
            if (Array.isArray(data) && data[0]?.Status === 'Success' && data[0]?.PostOffice?.length > 0) {
              const po = data[0].PostOffice[0];
              matchedCity = po.District || po.Name || '';
              matchedState = po.State || '';
            }
          }
        } catch {
          // fallback
        }

        if (!matchedCity) {
          const proxyRes = await fetch(`/api/pincode?pin=${cleanPin}`);
          if (proxyRes.ok) {
            const proxyData = await proxyRes.json();
            if (proxyData.success) {
              matchedCity = proxyData.city || proxyData.district || '';
              matchedState = proxyData.state || '';
            }
          }
        }

        if (matchedCity) {
          setCity(matchedCity);
          const foundState = INDIAN_STATES.find(
            (s) => s.toLowerCase() === matchedState.toLowerCase()
          );
          setStateName(foundState || matchedState || 'Tamil Nadu');
          setPincodeStatus('success');
          setPincodeMessage(`Verified: ${matchedCity}, ${matchedState}`);
        } else {
          setPincodeStatus('not_found');
          setPincodeMessage('Pincode not found. Please enter City and State manually.');
        }
      } catch {
        setPincodeStatus('not_found');
        setPincodeMessage('Pincode service busy. Please type City and State manually.');
      } finally {
        setPincodeLoading(false);
      }
    } else {
      setPincodeStatus('idle');
      setPincodeMessage(null);
    }
  };

  const handleFinalSignUpWithAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!pincode || pincode.length !== 6 || pincode[0] === '0') {
      setErrorMessage('Please enter a valid 6-digit Indian pincode.');
      return;
    }
    if (!city || city.trim().length < 2) {
      setErrorMessage('Please enter your City / District.');
      return;
    }
    if (!stateName) {
      setErrorMessage('Please select your State.');
      return;
    }
    if (!addressLine1 || addressLine1.trim().length < 2) {
      setErrorMessage('Please enter your Flat / House No. / Building.');
      return;
    }
    if (!addressLine2 || addressLine2.trim().length < 2) {
      setErrorMessage('Please enter your Street / Area / Locality.');
      return;
    }

    setLoading(true);
    const res = await signup({
      name: signUpName.trim(),
      phone: signUpPhone.trim(),
      email: signUpEmail.trim(),
      password: signUpPassword,
      confirmPassword: signUpConfirmPassword,
      dob: signUpDob || undefined,
      marketingConsent,
      termsAccepted: true,
      address: {
        type: addressType,
        recipientName: recipientName.trim() || signUpName.trim(),
        recipientPhone: recipientPhone.trim() || signUpPhone.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim(),
        landmark: landmark.trim() || undefined,
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        isDefault: isDefaultAddress,
      },
    });
    setLoading(false);

    if (!res.success) {
      const err = res.error || 'Failed to create heritage account.';
      setErrorMessage(err);
      if (err.toLowerCase().includes('email')) {
        setFieldErrors(prev => ({ ...prev, email: err }));
        setSignUpStep(1);
      } else if (err.toLowerCase().includes('mobile') || err.toLowerCase().includes('phone')) {
        setFieldErrors(prev => ({ ...prev, phone: err }));
        setSignUpStep(1);
      }
      return;
    }

    setSuccessInfo(`Welcome to Snehalayaa Silks, ${signUpName.split(' ')[0]}! Redirecting...`);
    setTimeout(() => {
      router.push(safeRedirect);
    }, 600);
  };

  const handleSkipAddressAndSignUp = async () => {
    setLoading(true);
    setErrorMessage(null);
    const res = await signup({
      name: signUpName.trim(),
      phone: signUpPhone.trim(),
      email: signUpEmail.trim(),
      password: signUpPassword,
      confirmPassword: signUpConfirmPassword,
      dob: signUpDob || undefined,
      marketingConsent,
      termsAccepted: true,
    });
    setLoading(false);

    if (!res.success) {
      const err = res.error || 'Failed to create heritage account.';
      setErrorMessage(err);
      if (err.toLowerCase().includes('email')) {
        setFieldErrors(prev => ({ ...prev, email: err }));
        setSignUpStep(1);
      } else if (err.toLowerCase().includes('mobile') || err.toLowerCase().includes('phone')) {
        setFieldErrors(prev => ({ ...prev, phone: err }));
        setSignUpStep(1);
      }
      return;
    }

    setSuccessInfo(`Welcome to Snehalayaa Silks, ${signUpName.split(' ')[0]}! Redirecting...`);
    setTimeout(() => {
      router.push(safeRedirect);
    }, 600);
  };

  const signinLink = redirectUrl
    ? `/signin?redirect=${encodeURIComponent(redirectUrl)}`
    : '/signin';

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div>
        {/* Step Indicator Header */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 pt-0.5 select-none">
          <button
            type="button"
            onClick={() => setSignUpStep(1)}
            className="flex items-center gap-1.5 cursor-pointer group"
          >
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                signUpStep === 1
                  ? 'bg-[#C9A24D] text-[#5C1A2B] shadow-2xs ring-2 ring-[#C9A24D]/30'
                  : 'bg-[#C9A24D] text-[#5C1A2B]'
              }`}
            >
              {signUpStep > 1 ? (
                <Check className="w-3 h-3 text-[#5C1A2B] stroke-[3]" />
              ) : (
                <span>1</span>
              )}
            </div>
            <span
              className={`text-[11px] font-sans font-semibold uppercase tracking-wider transition-colors ${
                signUpStep === 1 ? 'text-[#5C1A2B]' : 'text-[#8C8479] group-hover:text-[#5C1A2B]'
              }`}
            >
              Your Details
            </span>
          </button>

          <div
            className={`h-[1.5px] w-8 sm:w-12 transition-colors ${
              signUpStep === 2 ? 'bg-[#C9A24D]' : 'bg-[#DDD4C4]'
            }`}
          />

          <div className="flex items-center gap-1.5">
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                signUpStep === 2
                  ? 'bg-[#C9A24D] text-[#5C1A2B] shadow-2xs ring-2 ring-[#C9A24D]/30'
                  : 'border border-[#C9A24D]/70 text-[#8C8479] bg-transparent'
              }`}
            >
              <span>2</span>
            </div>
            <span
              className={`text-[11px] font-sans font-semibold uppercase tracking-wider transition-colors ${
                signUpStep === 2 ? 'text-[#5C1A2B]' : 'text-[#8C8479]'
              }`}
            >
              Delivery Address
            </span>
          </div>
        </div>

        {/* Inline Notifications */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-3 p-2.5 rounded-xl bg-[#5C1A2B]/10 border border-[#9E1B2C]/30 text-[#9E1B2C] text-xs flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </motion.div>
        )}

        {successInfo && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs flex items-start gap-2"
          >
            <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>{successInfo}</span>
          </motion.div>
        )}

        {/* ========================================================
            STEP 1: YOUR DETAILS
            ======================================================== */}
        {signUpStep === 1 && (
          <div className="space-y-2.5">
            <div>
              <label htmlFor="signup-name" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-0.5 font-sans">
                Full Name <span className="text-[#9E1B2C]">*</span>
              </label>
              <div className="relative">
                <input
                  id="signup-name"
                  ref={step1FirstInputRef}
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g., Ananya Ramachandran"
                  value={signUpName}
                  onChange={(e) => {
                    setSignUpName(e.target.value);
                    if (e.target.value.trim().length >= 2) {
                      clearFieldError('name');
                    }
                  }}
                  className={`w-full pl-9 pr-3 py-1.5 rounded-xl bg-white border text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors ${
                    fieldErrors.name
                      ? 'border-[#9E1B2C] focus:border-[#9E1B2C] focus:ring-1 focus:ring-[#9E1B2C]'
                      : 'border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B]'
                  }`}
                />
                <User className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
              </div>
              {fieldErrors.name && (
                <p className="text-[10px] text-[#9E1B2C] mt-0.5 font-sans">{fieldErrors.name}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label htmlFor="signup-mobile" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-0.5 font-sans">
                  Mobile (+91) <span className="text-[#9E1B2C]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="signup-mobile"
                    type="tel"
                    required
                    autoComplete="tel-national"
                    placeholder="98765 43210"
                    value={signUpPhone}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
                      setSignUpPhone(val);
                      if (val.length === 10 && /^[6-9]\d{9}$/.test(val)) {
                        clearFieldError('phone');
                      }
                    }}
                    className={`w-full pl-9 pr-3 py-1.5 rounded-xl bg-white border text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors ${
                      fieldErrors.phone
                        ? 'border-[#9E1B2C] focus:border-[#9E1B2C] focus:ring-1 focus:ring-[#9E1B2C]'
                        : 'border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B]'
                    }`}
                  />
                  <Phone className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
                </div>
                {fieldErrors.phone && (
                  <p className="text-[10px] text-[#9E1B2C] mt-0.5 font-sans">{fieldErrors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-0.5 font-sans">
                  Email Address <span className="text-[#9E1B2C]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="signup-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="ananya@example.com"
                    value={signUpEmail}
                    onChange={(e) => {
                      setSignUpEmail(e.target.value);
                      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value.trim())) {
                        clearFieldError('email');
                      }
                    }}
                    className={`w-full pl-9 pr-3 py-1.5 rounded-xl bg-white border text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors ${
                      fieldErrors.email
                        ? 'border-[#9E1B2C] focus:border-[#9E1B2C] focus:ring-1 focus:ring-[#9E1B2C]'
                        : 'border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B]'
                    }`}
                  />
                  <Mail className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
                </div>
                {fieldErrors.email && (
                  <p className="text-[10px] text-[#9E1B2C] mt-0.5 font-sans">{fieldErrors.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label htmlFor="signup-password" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-0.5 font-sans">
                  Password <span className="text-[#9E1B2C]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showSignUpPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    placeholder="Min 8 characters"
                    value={signUpPassword}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSignUpPassword(val);
                      if (val.length >= 8 && /[A-Z]/.test(val) && /[0-9]/.test(val)) {
                        clearFieldError('password');
                      }
                      if (signUpConfirmPassword && val === signUpConfirmPassword) {
                        clearFieldError('confirmPassword');
                      }
                    }}
                    className={`w-full pl-9 pr-8 py-1.5 rounded-xl bg-white border text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors ${
                      fieldErrors.password
                        ? 'border-[#9E1B2C] focus:border-[#9E1B2C] focus:ring-1 focus:ring-[#9E1B2C]'
                        : 'border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B]'
                    }`}
                  />
                  <Lock className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
                  <button
                    type="button"
                    onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                    className="absolute right-2.5 top-2.5 text-[#8C8479] hover:text-[#5C1A2B] cursor-pointer"
                    aria-label={showSignUpPassword ? 'Hide password' : 'Show password'}
                  >
                    {showSignUpPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-[10px] text-[#9E1B2C] mt-0.5 font-sans">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-confirm-password" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-0.5 font-sans">
                  Confirm Password <span className="text-[#9E1B2C]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={signUpConfirmPassword}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSignUpConfirmPassword(val);
                      if (val && val === signUpPassword) {
                        clearFieldError('confirmPassword');
                      }
                    }}
                    className={`w-full pl-9 pr-8 py-1.5 rounded-xl bg-white border text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors ${
                      fieldErrors.confirmPassword
                        ? 'border-[#9E1B2C] focus:border-[#9E1B2C] focus:ring-1 focus:ring-[#9E1B2C]'
                        : 'border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B]'
                    }`}
                  />
                  <Lock className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2.5 top-2.5 text-[#8C8479] hover:text-[#5C1A2B] cursor-pointer"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="text-[10px] text-[#9E1B2C] mt-0.5 font-sans">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            </div>

            {/* Password Strength Meter */}
            {signUpPassword && (
              <div className="p-2 rounded-xl bg-white border border-[#DDD4C4] space-y-1 text-[11px]">
                <div className="flex items-center justify-between font-sans">
                  <span className="text-[#59524B]">Password Strength:</span>
                  <span
                    className={`font-semibold ${
                      passwordStrengthScore === 3
                        ? 'text-emerald-700'
                        : passwordStrengthScore === 2
                        ? 'text-[#B89746]'
                        : 'text-[#9E1B2C]'
                    }`}
                  >
                    {passwordStrengthScore === 3
                      ? 'Strong'
                      : passwordStrengthScore === 2
                      ? 'Medium'
                      : 'Weak'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 h-1">
                  <div
                    className={`rounded-full transition-colors ${
                      passwordStrengthScore >= 1 ? 'bg-[#9E1B2C]' : 'bg-gray-200'
                    }`}
                  />
                  <div
                    className={`rounded-full transition-colors ${
                      passwordStrengthScore >= 2 ? 'bg-[#B89746]' : 'bg-gray-200'
                    }`}
                  />
                  <div
                    className={`rounded-full transition-colors ${
                      passwordStrengthScore === 3 ? 'bg-emerald-600' : 'bg-gray-200'
                    }`}
                  />
                </div>
                <div className="flex items-center gap-3 text-[10px] text-[#736B63] pt-0.5">
                  <span className={passwordCriteria.length ? 'text-emerald-700 font-medium' : ''}>
                    {passwordCriteria.length ? '✓' : '•'} 8+ chars
                  </span>
                  <span className={passwordCriteria.uppercase ? 'text-emerald-700 font-medium' : ''}>
                    {passwordCriteria.uppercase ? '✓' : '•'} 1 Uppercase
                  </span>
                  <span className={passwordCriteria.number ? 'text-emerald-700 font-medium' : ''}>
                    {passwordCriteria.number ? '✓' : '•'} 1 Number
                  </span>
                </div>
              </div>
            )}

            {/* Optional Date of Birth */}
            <div>
              <div className="flex items-center justify-between mb-0.5">
                <label htmlFor="signup-dob" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] font-sans">
                  Birthday / Anniversary
                </label>
                <span className="text-[10px] font-sans text-[#B89746] font-medium">
                  Special gift on your special day ✨
                </span>
              </div>
              <div className="relative">
                <input
                  id="signup-dob"
                  type="date"
                  value={signUpDob}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => {
                    setSignUpDob(e.target.value);
                    if (!e.target.value) {
                      clearFieldError('dob');
                    } else {
                      const sel = new Date(e.target.value);
                      const now = new Date();
                      now.setHours(0, 0, 0, 0);
                      if (sel <= now) {
                        clearFieldError('dob');
                      }
                    }
                  }}
                  className={`w-full pl-9 pr-3 py-1.5 rounded-xl bg-white border text-xs font-sans text-[#242220] outline-none ${
                    fieldErrors.dob
                      ? 'border-[#9E1B2C] focus:border-[#9E1B2C] focus:ring-1 focus:ring-[#9E1B2C]'
                      : 'border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B]'
                  }`}
                />
                <Calendar className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
              </div>
              {fieldErrors.dob && (
                <p className="text-[10px] text-[#9E1B2C] mt-0.5 font-sans">{fieldErrors.dob}</p>
              )}
            </div>

            {/* Checkboxes */}
            <div className="space-y-1.5 pt-0.5">
              <label className="flex items-start gap-2 cursor-pointer text-[11px] text-[#59524B]">
                <input
                  type="checkbox"
                  required
                  checked={termsAccepted}
                  onChange={(e) => {
                    setTermsAccepted(e.target.checked);
                    if (e.target.checked) clearFieldError('terms');
                  }}
                  className="w-3.5 h-3.5 rounded text-[#5C1A2B] focus:ring-[#5C1A2B] border-[#DDD4C4] mt-0.5"
                />
                <span>
                  I agree to the{' '}
                  <Link
                    href="/pages/terms-and-conditions"
                    target="_blank"
                    className="text-[#5C1A2B] underline hover:text-[#681A28]"
                  >
                    Terms &amp; Conditions
                  </Link>{' '}
                  and{' '}
                  <Link
                    href="/pages/privacy-policy"
                    target="_blank"
                    className="text-[#5C1A2B] underline hover:text-[#681A28]"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {fieldErrors.terms && (
                <p className="text-[10px] text-[#9E1B2C] pl-5 font-sans">{fieldErrors.terms}</p>
              )}

              <label className="flex items-start gap-2 cursor-pointer text-[11px] text-[#59524B]">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="w-3.5 h-3.5 rounded text-[#5C1A2B] focus:ring-[#5C1A2B] border-[#DDD4C4] mt-0.5"
                />
                <span>Send me updates about new arrivals &amp; bespoke bridal weaves on WhatsApp/Email.</span>
              </label>
            </div>
          </div>
        )}

        {/* ========================================================
            STEP 2: DELIVERY ADDRESS
            ======================================================== */}
        {signUpStep === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="space-y-3.5"
          >
            <div className="border-b border-[#E5DDD0]/70 pb-2">
              <h3 className="font-heading font-medium text-base sm:text-lg text-[#5C1A2B] tracking-tight">
                Where should we deliver your silks?
              </h3>
              <p className="text-[11px] text-[#B89746] font-sans mt-0.5">
                Add now for faster checkout. You can edit this anytime.
              </p>
            </div>

            {/* Address Type */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1 font-sans">
                Address Type
              </label>
              <div className="flex items-center gap-2">
                {(['Home', 'Work', 'Other'] as const).map((type) => {
                  const isSelected = addressType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setAddressType(type)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-heading font-semibold uppercase tracking-wider transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-[#5C1A2B] text-[#FAF8F5] border-[#C9A24D] shadow-2xs ring-1 ring-[#C9A24D]/30'
                          : 'bg-white text-[#59524B] border-[#DDD4C4] hover:bg-[#F5EFE6]/60'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recipient Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="address-recipient-name" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1 font-sans">
                  Recipient Name <span className="text-[#9E1B2C]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="address-recipient-name"
                    ref={step2FirstInputRef}
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Recipient full name"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors"
                  />
                  <User className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
                </div>
              </div>

              <div>
                <label htmlFor="address-recipient-phone" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1 font-sans">
                  Recipient Mobile <span className="text-[#9E1B2C]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="address-recipient-phone"
                    type="tel"
                    required
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                    placeholder="10-digit number"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors"
                  />
                  <Phone className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
                </div>
              </div>
            </div>

            {/* Pincode & City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="address-pincode" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1 font-sans">
                  Pincode <span className="text-[#9E1B2C]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="address-pincode"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    required
                    value={pincode}
                    onChange={(e) => handlePincodeChange(e.target.value)}
                    placeholder="6-digit pincode"
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors"
                  />
                  <MapPin className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
                  {pincodeLoading && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C9A24D] absolute right-2.5 top-2.5" />
                  )}
                  {!pincodeLoading && pincodeStatus === 'success' && (
                    <Check className="w-4 h-4 text-[#2B7A4B] absolute right-2.5 top-2.5 stroke-[2.5]" />
                  )}
                </div>
                {pincodeMessage && (
                  <p
                    aria-live="polite"
                    className={`text-[10px] mt-1 font-sans ${
                      pincodeStatus === 'success'
                        ? 'text-[#2B7A4B] font-medium'
                        : pincodeStatus === 'not_found'
                        ? 'text-[#9E1B2C]'
                        : 'text-[#8C8479]'
                    }`}
                  >
                    {pincodeMessage}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="address-city" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1 font-sans">
                  City / District <span className="text-[#9E1B2C]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="address-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Chennai"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors"
                  />
                  <Building2 className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
                </div>
              </div>
            </div>

            {/* State & Landmark */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="address-state" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1 font-sans">
                  State <span className="text-[#9E1B2C]">*</span>
                </label>
                <div className="relative">
                  <select
                    id="address-state"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans text-[#242220] outline-none transition-colors cursor-pointer"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="address-landmark" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1 font-sans">
                  Landmark (Optional)
                </label>
                <div className="relative">
                  <input
                    id="address-landmark"
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g., Near Kapaleeshwarar Temple"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors"
                  />
                  <Compass className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
                </div>
              </div>
            </div>

            {/* Flat & Street */}
            <div>
              <label htmlFor="address-line1" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1 font-sans">
                Flat / House No. / Building <span className="text-[#9E1B2C]">*</span>
              </label>
              <div className="relative">
                <input
                  id="address-line1"
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="e.g., Villa 14, Poes Garden"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors"
                />
                <Home className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label htmlFor="address-line2" className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C1A2B] mb-1 font-sans">
                Street / Area / Locality <span className="text-[#9E1B2C]">*</span>
              </label>
              <div className="relative">
                <input
                  id="address-line2"
                  type="text"
                  required
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="e.g., Near Cathedral Road, Alwarpet"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C1A2B] focus:ring-1 focus:ring-[#5C1A2B] text-xs sm:text-sm font-sans placeholder:text-gray-400 outline-none transition-colors"
                />
                <Navigation className="w-3.5 h-3.5 text-[#8C8479] absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Default Address Checkbox */}
            <div className="pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer text-[11px] text-[#59524B]">
                <input
                  type="checkbox"
                  checked={isDefaultAddress}
                  onChange={(e) => setIsDefaultAddress(e.target.checked)}
                  className="w-3.5 h-3.5 rounded text-[#5C1A2B] focus:ring-[#5C1A2B] border-[#DDD4C4]"
                />
                <span>Make this my default delivery address</span>
              </label>
            </div>
          </motion.div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="pt-3 mt-3 border-t border-[#E5DDD0]/70">
        {signUpStep === 1 ? (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => handleContinueToAddress()}
              className="w-full h-11 sm:h-12 rounded-xl bg-[#5C1A2B] hover:bg-[#681A28] text-[#FAF8F5] text-xs font-heading font-semibold uppercase tracking-widest transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continue to Address</span>
              <ArrowRight className="w-4 h-4 text-[#DFBD4F]" />
            </button>

            {/* Divider: Equal Width Lines & Vertically Centered */}
            <div className="relative my-2.5 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E5DDD0]" />
              </div>
              <span className="relative bg-[#FAF8F5] px-4 text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-widest text-[#8C8479]">
                OR
              </span>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignUpClick}
              disabled={loading}
              className="w-full h-11 sm:h-12 px-4 rounded-xl border border-[#DDD4C4] bg-white hover:bg-[#F5EFE6]/60 text-xs sm:text-sm font-sans font-medium text-[#242220] transition-colors flex items-center justify-center gap-3 cursor-pointer shadow-2xs hover:border-[#B89746]/60"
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
              <span>Sign up with Google</span>
            </button>

            <p className="text-center text-xs sm:text-[13px] text-[#59524B] pt-1">
              Already have an account?{' '}
              {onSwitchTab ? (
                <button
                  type="button"
                  onClick={() => onSwitchTab('signin')}
                  className="text-[#5C1A2B] font-semibold hover:underline cursor-pointer bg-transparent border-0 p-0"
                >
                  Sign in
                </button>
              ) : (
                <Link
                  href={signinLink}
                  className="text-[#5C1A2B] font-semibold hover:underline"
                >
                  Sign in
                </Link>
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleFinalSignUpWithAddress}
              disabled={loading}
              className="w-full h-11 sm:h-12 rounded-xl bg-[#5C1A2B] hover:bg-[#681A28] disabled:opacity-50 text-[#FAF8F5] text-xs font-heading font-semibold uppercase tracking-widest transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#DFBD4F]" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#DFBD4F]" />
                  <span>Create Heritage Account</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between pt-0.5 px-1 text-xs font-sans">
              <button
                type="button"
                onClick={() => {
                  setSignUpStep(1);
                  setErrorMessage(null);
                }}
                className="text-[#5C1A2B] hover:text-[#681A28] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleSkipAddressAndSignUp}
                disabled={loading}
                className="text-[#B89746] hover:text-[#5C1A2B] underline font-medium cursor-pointer transition-colors"
              >
                Skip for now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SignUpForm;
