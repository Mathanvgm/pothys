'use client';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAuthPortal } from '@/context/AuthPortalContext';
import { useAuth } from '@/context/AuthContext';
import { assetPath } from '@/lib/assetPath';
import { SignInForm } from './SignInForm';
import { SignUpForm } from './SignUpForm';
import { AuthBackdrop } from './AuthBackdrop';
import { SareeDoorsIntro } from '@/components/intro/SareeDoorsIntro';

// ============================================================================
// 📐 DESIGN SYSTEM SPACING & LAYOUT CONSTANTS
// Centralized tokens for perfect pixel-grid alignment across all panels & forms
// ============================================================================
export const AUTH_LAYOUT = {
  card: {
    desktopWidth: 'min(1120px, 86vw)',
    desktopHeight: 'min(660px, 84dvh)',
    mobileWidth: 'min(94vw, 480px)',
    mobileHeight: 'min(680px, 92dvh)',
    borderRadius: 'rounded-3xl',
  },
  leftPanel: {
    padding: 'p-6 lg:p-8',
  },
  rightPanel: {
    paddingDesktop: 'p-[36px_44px]',
    paddingMobile: 'px-6 py-4 sm:px-8 sm:py-6',
  },
  controls: {
    primaryButtonHeight: 'h-11 sm:h-12', // 48px on desktop, 44px on mobile
    inputHeight: 'h-11 sm:h-12',         // 48px on desktop, 44px on mobile
    inputRadius: 'rounded-xl',
    iconButtonSize: 'w-9 h-9',           // 36px circular action buttons
    iconButtonGap: 'gap-2',              // 8px gap between action buttons
    checkboxSize: 'w-[16px] h-[16px]',
    rowGap: 'gap-3 sm:gap-4',            // 16px CSS grid gap on desktop
  },
};

// ============================================================================
// 🎨 SILK MOTION CONFIGURATION
// All timings, easings, physics springs, and brand colors in one tunable object
// ============================================================================
export const SILK_MOTION_CONFIG = {
  timings: {
    totalOpenDuration: 1.6,       // Overall cinematic entrance duration (seconds)
    totalCloseDuration: 0.7,      // Fluid reverse sequence duration (seconds)
    rippleDuration: 0.55,         // Initial silk circle expansion (seconds)
    curtainDelay: 0.32,           // Delay before zari curtains part (seconds)
    curtainDuration: 0.75,        // Duration of zari curtains parting (seconds)
    cardDelay: 0.65,              // Delay before portal split-card elevates (seconds)
    cardSpringStiffness: 120,     // Spring stiffness for the elevation
    cardSpringDamping: 18,        // Spring damping for the elevation
    imageRevealDelay: 0.82,       // Left panel clip-path unveiling delay (seconds)
    imageRevealDuration: 0.65,    // Left panel unveiling duration (seconds)
    kenBurnsDuration: 8.0,        // Slow continuous heirloom zoom (seconds)
    quoteStartDelay: 0.88,        // Delay before quote words appear (seconds)
    quoteWordStagger: 0.055,      // Word-by-word stagger duration (seconds)
    quoteUnderlineDelay: 1.18,    // Delay for the gold thread underline (seconds)
    benefitStartDelay: 1.05,      // First benefit item entrance (seconds)
    benefitStagger: 0.11,         // Stagger between benefit rows (seconds)
    formStartDelay: 0.95,         // Form elements entrance delay (seconds)
    formItemStagger: 0.065,       // Form elements stagger duration (seconds)
    sheenDelay: 1.25,             // Diagonal silk luster light sweep delay (seconds)
    sheenDuration: 1.1,           // Light sweep duration (seconds)
    particleStartDelay: 0.85,     // Zari sparkle drift start (seconds)
    reducedMotionDuration: 0.2,   // Fast fallback duration for prefers-reduced-motion
  },
  colors: {
    maroonPrimary: '#5C1A2B',
    maroonDeep: '#3B0810',
    maroonDarkest: '#24040A',
    maroonLight: '#6B1A33',
    goldPrimary: '#DFBD4F',
    goldAntique: '#C9A24B',
    goldAccent: '#B89746',
    goldLight: '#F3E5AB',
    creamBg: '#FAF8F5',
    creamMuted: '#EDE4D6',
  },
  easings: {
    silkFlow: [0.16, 1, 0.3, 1] as const,     // Custom luxury silk deceleration curve
    curtainPart: [0.22, 1, 0.36, 1] as const,  // Heavyweight Kanchipuram silk temple parting
    smoothFade: [0.25, 0.1, 0.25, 1] as const,
  },
};

// Curated upward-floating gold zari sparkles (8-12 particles)
const ZARI_SPARKLES = [
  { id: 1, left: '16%', top: '68%', x: -18, y: -95, delay: 0.85, size: 5 },
  { id: 2, left: '24%', top: '52%', x: 22, y: -110, delay: 0.94, size: 4 },
  { id: 3, left: '33%', top: '72%', x: -12, y: -80, delay: 1.05, size: 6 },
  { id: 4, left: '46%', top: '56%', x: 26, y: -125, delay: 0.92, size: 4 },
  { id: 5, left: '54%', top: '64%', x: -20, y: -100, delay: 1.14, size: 5 },
  { id: 6, left: '66%', top: '76%', x: 16, y: -105, delay: 0.98, size: 6 },
  { id: 7, left: '76%', top: '48%', x: -22, y: -88, delay: 1.18, size: 4 },
  { id: 8, left: '84%', top: '64%', x: 12, y: -115, delay: 0.95, size: 5 },
  { id: 9, left: '28%', top: '38%', x: 18, y: -75, delay: 1.08, size: 4 },
  { id: 10, left: '62%', top: '40%', x: -14, y: -90, delay: 1.22, size: 5 },
];

export const AuthPortalModal: React.FC = () => {
  const {
    isOpen,
    activeTab,
    soundEnabled,
    closeAuthPortal,
    setActiveTab,
    toggleSound,
    playSilkChime,
    restoreTriggerFocus,
    welcomeIntro,
    closeWelcomeIntro,
  } = useAuthPortal();
  const { refreshUser } = useAuth();

  const handleWelcomeComplete = React.useCallback(async () => {
    closeWelcomeIntro();
    try {
      await refreshUser();
    } catch {}
  }, [closeWelcomeIntro, refreshUser]);

  const [mounted, setMounted] = useState(false);
  const modalContainerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Sync video audio mute with portal soundEnabled state
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = !soundEnabled;
    }
  }, [soundEnabled]);

  // Restart & play video when modal opens
  useEffect(() => {
    if (isOpen && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  }, [isOpen]);

  // Mount flag for browser-only Portal rendering & preload curtain assets
  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const preloadUrls = [
        '/assets/curtain/curtain-left.jpg',
        '/assets/curtain/curtain-right.jpg',
        '/assets/curtain/royal-seal.jpg',
      ];
      preloadUrls.forEach((url) => {
        const img = new Image();
        img.src = url;
      });
    }
  }, []);

  // Play delicate chime upon opening if sound enabled
  useEffect(() => {
    if (isOpen) {
      playSilkChime();
    }
  }, [isOpen, playSilkChime]);

  // Lock body scroll and handle keyboard accessibility (Escape & Focus Trap)
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAuthPortal();
        return;
      }

      // Accessible Focus Trap within modal
      if (e.key === 'Tab' && modalContainerRef.current) {
        const focusableElements = modalContainerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Initial focus into active form input after modal animates in
    const focusTimer = setTimeout(() => {
      const activeInput = modalContainerRef.current?.querySelector<HTMLInputElement>(
        'input:not([disabled]):not([type="hidden"])'
      );
      if (activeInput) {
        activeInput.focus();
      }
    }, prefersReducedMotion ? 60 : 700);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(focusTimer);
      restoreTriggerFocus();
    };
  }, [isOpen, closeAuthPortal, prefersReducedMotion, restoreTriggerFocus]);

  if (!mounted) return null;

  return createPortal(
    <>
      <AnimatePresence mode="wait">
        {isOpen && (
        <div
          ref={modalContainerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Sign In or Create Account"
          className="fixed inset-0 z-[99990] flex items-center justify-center p-3 sm:p-4 overflow-y-auto selection:bg-[#B89746]/20 selection:text-[#5C1A2B] min-h-[100dvh]"
        >
          {/* ================================================================
              LAYERED ON-BRAND BACKGROUND (CSS/SVG only, cinematic)
              ================================================================ */}
          <AuthBackdrop />

          {/* Backdrop dismiss overlay (clicking outside the card closes modal) */}
          <div
            onClick={closeAuthPortal}
            className="fixed inset-0 z-20 cursor-pointer"
            aria-label="Close dialog overlay"
          />

          {/* ================================================================
              REALISTIC KANCHIPURAM SILK SAREE CURTAIN PARTING
              Matches realistic saree opening from reference video
              ================================================================ */}
          {!prefersReducedMotion && (
            <SareeDoorsIntro variant="login" />
          )}

          {/* Micro-sparkles layer (ZARI_SPARKLES) */}
          {!prefersReducedMotion && (
            <div className="fixed inset-0 pointer-events-none z-25 overflow-hidden">
              {ZARI_SPARKLES.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, scale: 0, y: 0, x: 0 }}
                  animate={{
                    opacity: [0, 0.9, 0],
                    scale: [0, 1.25, 0.3],
                    y: p.y,
                    x: p.x,
                  }}
                  transition={{
                    duration: 1.6,
                    delay: p.delay,
                    ease: 'easeOut',
                  }}
                  style={{
                    position: 'absolute',
                    left: p.left,
                    top: p.top,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${SILK_MOTION_CONFIG.colors.goldPrimary} 0%, ${SILK_MOTION_CONFIG.colors.goldLight} 70%, transparent 100%)`,
                    boxShadow: '0 0 10px rgba(223, 189, 79, 0.8)',
                  }}
                />
              ))}
            </div>
          )}

          {/* ================================================================
              EXACT FIXED CARD SIZE: IDENTICAL IN BOTH MODES & ALL STEPS
              Desktop (1024px+): width: min(1180px, 94vw); height: min(700px, 90dvh)
              Mobile/Tablet: width: min(94vw, 480px); height: min(680px, 92dvh)
              Centered with fixed positioning + flex centering (min-height: 100dvh).
              Card height is set directly on the card frame (never on content).
              ================================================================ */}
          <div className="relative z-30 w-full h-full flex items-center justify-center pointer-events-none">
            <motion.div
              ref={cardRef}
              initial={
                prefersReducedMotion
                  ? { opacity: 0, scale: 0.98 }
                  : {
                      opacity: 0,
                      y: 40,
                      scale: 0.95,
                    }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, scale: 1 }
                  : {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: {
                        delay: SILK_MOTION_CONFIG.timings.cardDelay,
                        type: 'spring',
                        stiffness: SILK_MOTION_CONFIG.timings.cardSpringStiffness,
                        damping: SILK_MOTION_CONFIG.timings.cardSpringDamping,
                      },
                    }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0, scale: 0.98, transition: { duration: 0.15 } }
                  : {
                      opacity: 0,
                      y: 20,
                      scale: 0.94,
                      transition: {
                        duration: 0.35,
                        ease: SILK_MOTION_CONFIG.easings.silkFlow,
                      },
                    }
              }
              drag={typeof window !== 'undefined' && window.innerWidth < 768 ? 'y' : false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.5 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 130) {
                  closeAuthPortal();
                }
              }}
              className="relative pointer-events-auto w-[min(94vw,480px)] md:w-[min(1120px,86vw)] max-h-[92dvh] md:max-h-[90dvh] bg-[#FAF8F5] rounded-3xl overflow-hidden flex flex-col md:flex-row md:items-stretch select-none box-border my-auto shadow-2xl"
              style={{
                border: '2px solid',
                borderColor: 'transparent',
                backgroundClip: 'padding-box',
                outline: '2px solid rgba(212,175,55,0.55)',
                outlineOffset: '0px',
                boxShadow: '0 0 60px rgba(212,175,55,0.25), 0 0 var(--ambient-glow, rgba(180,80,40,0.35)) 80px, 0 28px 72px rgba(0,0,0,0.58)',
                animation: prefersReducedMotion ? 'none' : 'tCardGlow 6s ease-in-out infinite',
              }}
            >
              {/* Micro-detail: Diagonal Silk Sheen Sweep across Card */}
              {!prefersReducedMotion && (
                <motion.div
                  initial={{ x: '-130%', opacity: 0 }}
                  animate={{
                    x: '230%',
                    opacity: [0, 0.45, 0],
                  }}
                  transition={{
                    delay: SILK_MOTION_CONFIG.timings.sheenDelay,
                    duration: SILK_MOTION_CONFIG.timings.sheenDuration,
                    ease: SILK_MOTION_CONFIG.easings.silkFlow,
                  }}
                  className="absolute inset-0 pointer-events-none -skew-x-12 bg-gradient-to-r from-transparent via-[#DFBD4F]/25 to-transparent z-40"
                />
              )}

              {/* Mobile Drag-to-Dismiss Handle Pill (< 768px) */}
              <div className="md:hidden absolute top-2 left-0 right-0 z-50 flex justify-center pointer-events-auto">
                <div className="w-12 h-1 rounded-full bg-[#DFBD4F]/60 shadow-xs" />
              </div>

              {/* ============================================================
                  LEFT MEDIA PANEL:
                  Equal height with right panel on tablet & desktop (md:w-1/2, md:h-auto, self-stretch).
                  Under 768px: slim 130px banner above form.
                  ============================================================ */}
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        clipPath: 'inset(0 100% 0 0)',
                        opacity: 0.8,
                      }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : {
                        clipPath: 'inset(0 0% 0 0)',
                        opacity: 1,
                        transition: {
                          delay: SILK_MOTION_CONFIG.timings.imageRevealDelay,
                          duration: SILK_MOTION_CONFIG.timings.imageRevealDuration,
                          ease: SILK_MOTION_CONFIG.easings.silkFlow,
                        },
                      }
                }
                className="relative overflow-hidden bg-[#3B0810] min-w-0 flex flex-col justify-between items-start text-white h-[130px] md:h-auto w-full md:w-1/2 md:flex-[0_0_50%] md:self-stretch shrink-0 box-border"
              >
                {/* Background Bridal Video with Continuous Loop */}
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                  <video
                    ref={videoRef}
                    src={assetPath('/assets/snehalayaasilks_2_video.mp4')}
                    poster={assetPath('/assets/images/categories/bridal-collection.jpg')}
                    autoPlay
                    loop
                    muted={!soundEnabled}
                    playsInline
                    className="w-full h-full object-cover object-center filter brightness-100 absolute inset-0"
                  />
                </div>

                {/* Subtle gradient overlay (maroon at bottom fading to transparent, about 0.35 opacity) */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2A0610]/40 via-transparent to-black/25 z-0 pointer-events-none" />

                {/* Snehalayaa Silks Brand Logo (top-left, fixed offset) */}
                <div className="relative z-10 p-3.5 sm:p-5 md:p-6 lg:p-8">
                  <Link
                    href="/"
                    onClick={closeAuthPortal}
                    className="inline-block transition-transform duration-200 hover:scale-[1.02]"
                    title="Snehalayaa Silks Home"
                  >
                    <img
                      src={assetPath('/assets/images/snehalayaa-logo-white.png')}
                      alt="Snehalayaa Silks"
                      className="h-6 sm:h-7 md:h-8 lg:h-9 w-auto object-contain drop-shadow-md"
                    />
                  </Link>
                </div>
              </motion.div>

              {/* ============================================================
                  RIGHT FORM PANEL:
                  Flex column with max-height, desktop padding 28px 36px,
                  min-width: 0, min-height: 0, header fixed, scrollable body.
                  ============================================================ */}
              <div className="flex flex-col min-w-0 min-h-0 max-h-[92dvh] md:max-h-[90dvh] overflow-hidden bg-[#FAF8F5] px-5 sm:px-7 md:px-8 lg:px-9 py-3.5 sm:py-5 lg:py-6 justify-between box-border w-full md:w-1/2 md:flex-[0_0_50%] md:self-stretch">
                {/* 1. TOP HEADER: TITLE + ACTION SUITE (Fixed at top) */}
                <div className="shrink-0 w-full border-b border-[#E5DDD0] flex items-center justify-between pb-2.5 sm:pb-3 box-border">
                  {/* Single Heading on Left: "SIGN IN" or "CREATE ACCOUNT" with gold underline */}
                  <div className="min-w-0">
                    <h2 className="pb-1.5 font-heading text-sm sm:text-base font-semibold tracking-wider uppercase relative whitespace-nowrap text-[#5C1A2B] inline-block select-none">
                      <span>{activeTab === 'signin' ? 'SIGN IN' : 'CREATE ACCOUNT'}</span>
                      <div className="absolute -bottom-[1px] left-0 right-0 h-0.5 bg-gradient-to-r from-[#B89746] via-[#DFBD4F] to-[#B89746]" />
                    </h2>
                  </div>

                  {/* Action Buttons on Right: Equal 36px circular buttons, 8px gap */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={toggleSound}
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                        soundEnabled
                          ? 'bg-[#5C1A2B] text-[#DFBD4F] shadow-xs'
                          : 'bg-[#EDE4D6]/70 text-[#8C8479] hover:text-[#5C1A2B] hover:bg-[#EDE4D6]'
                      }`}
                      aria-label={soundEnabled ? 'Mute ambient silk chime' : 'Enable ambient silk chime'}
                      title={soundEnabled ? 'Silk chime is ON' : 'Silk chime is OFF (click to enable)'}
                    >
                      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={closeAuthPortal}
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center bg-[#EDE4D6]/70 hover:bg-[#5C1A2B] text-[#5C1A2B] hover:text-[#FAF8F5] transition-all duration-200 cursor-pointer shadow-2xs hover:scale-105 shrink-0"
                      aria-label="Close dialog"
                    >
                      <X className="w-4 h-4 stroke-[2]" />
                    </button>
                  </div>
                </div>

                {/* 2. BODY AREA: Scrollable with overflow-y: auto */}
                <div className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain pr-1 sm:pr-1.5 pt-2 sm:pt-3 box-border scrollbar-thin scrollbar-thumb-[#C9A24D]/40 scrollbar-track-transparent">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="w-full flex-1 min-h-0 flex flex-col justify-between box-border"
                    >
                      {activeTab === 'signin' ? (
                        <SignInForm
                          onSwitchTab={(tab: 'signin' | 'signup') => setActiveTab(tab)}
                          onSuccess={closeAuthPortal}
                        />
                      ) : (
                        <SignUpForm
                          onSwitchTab={(tab: 'signin' | 'signup') => setActiveTab(tab)}
                          onSuccess={closeAuthPortal}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>

    {/* Fullscreen Customer Saree Doors Welcome Intro after account creation */}
    <AnimatePresence>
      {welcomeIntro?.isOpen && (
        <SareeDoorsIntro
          key="saree-doors-welcome"
          variant="welcome"
          firstName={welcomeIntro.firstName}
          returnUrl={welcomeIntro.returnUrl}
          onComplete={handleWelcomeComplete}
          onSkip={handleWelcomeComplete}
        />
      )}
    </AnimatePresence>
  </>,
  document.body
);
};

export default AuthPortalModal;