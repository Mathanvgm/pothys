'use client';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { assetPath } from '@/lib/assetPath';

export interface SareeDoorsIntroProps {
  variant: 'login' | 'welcome';
  firstName?: string;
  returnUrl?: string;
  onDoorsOpen?: () => void;
  onComplete?: () => void;
  onSkip?: () => void;
}

// Timeline configuration in milliseconds (centralized & tunable)
export const DOORS_TIMELINE = {
  mount: 0,
  routeReplace: 150,           // Home page loads behind closed doors
  medallionInStart: 120,
  medallionInDuration: 0.23,   // 120ms to ~350ms
  doorsPartStart: 350,
  doorsPartDuration: 0.65,     // 350ms to 1000ms
  skipVisible: 400,
  welcomeContentDelay: 1.0,    // 1000ms
  welcomeContentDuration: 0.5, // 1000ms to 1500ms
  holdEnd: 3000,               // Auto-advance dissolve begins at 3000ms
  dissolveDuration: 600,       // 600ms smooth dissolve revealing home page
  reducedMotionHold: 2000,
};

// Deterministic floating gold dust particles (12 for desktop, 6 for mobile)
const DUST_PARTICLES = [
  { id: 1, left: '14%', top: '78%', size: 2.2, duration: 4.8, delay: 0.2 },
  { id: 2, left: '26%', top: '86%', size: 3.0, duration: 5.4, delay: 0.8 },
  { id: 3, left: '38%', top: '70%', size: 2.0, duration: 4.5, delay: 0.4 },
  { id: 4, left: '48%', top: '88%', size: 2.5, duration: 5.1, delay: 1.1 },
  { id: 5, left: '59%', top: '75%', size: 3.2, duration: 4.9, delay: 0.6 },
  { id: 6, left: '72%', top: '82%', size: 2.0, duration: 5.6, delay: 1.4 },
  { id: 7, left: '84%', top: '68%', size: 2.8, duration: 4.6, delay: 0.3 },
  { id: 8, left: '22%', top: '55%', size: 2.0, duration: 5.0, delay: 1.6 },
  { id: 9, left: '42%', top: '48%', size: 2.5, duration: 4.3, delay: 0.9 },
  { id: 10, left: '65%', top: '58%', size: 3.0, duration: 5.5, delay: 1.8 },
  { id: 11, left: '79%', top: '52%', size: 2.2, duration: 4.7, delay: 0.5 },
  { id: 12, left: '91%', top: '64%', size: 2.6, duration: 5.2, delay: 1.2 },
];

export const SareeDoorsIntro: React.FC<SareeDoorsIntroProps> = ({
  variant,
  firstName,
  returnUrl,
  onDoorsOpen,
  onComplete,
  onSkip,
}) => {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { refreshUser } = useAuth();

  const isLoginVariant = variant === 'login';

  // Animation phase states for welcome variant
  const [phase, setPhase] = useState<'doors_closed' | 'doors_parting' | 'welcome_content' | 'dissolving'>(
    'doors_closed'
  );
  const [showSkip, setShowSkip] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const enterBtnRef = useRef<HTMLButtonElement>(null);
  const hasCompletedRef = useRef(false);
  const isDissolvingRef = useRef(false);
  const timersRef = useRef<NodeJS.Timeout[]>([]);

  // Format recipient first name: first word of full name
  const cleanFirstName = firstName?.trim() ? firstName.trim().split(' ')[0] : '';
  const welcomeHeading = cleanFirstName
    ? `Welcome to the Family, ${cleanFirstName}`
    : 'Welcome to the Family';

  const targetDestination = returnUrl || '/';

  // Detect mobile viewport (< 768px) and preload door assets
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const checkMobile = () => setIsMobile(window.innerWidth < 768);
      checkMobile();
      window.addEventListener('resize', checkMobile);

      // Pre-decode curtain assets
      const preloadUrls = [
        assetPath('/assets/curtain/curtain-left.jpg'),
        assetPath('/assets/curtain/curtain-right.jpg'),
        assetPath('/assets/curtain/royal-seal.jpg'),
      ];
      preloadUrls.forEach((url) => {
        const img = new window.Image();
        img.src = url;
        if (img.decode) {
          img.decode().catch(() => {});
        }
      });

      return () => window.removeEventListener('resize', checkMobile);
    }
  }, []);

  // Lock body scroll while overlay is mounted
  useEffect(() => {
    if (isLoginVariant) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isLoginVariant]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  // Completion function: guarded against double-invocation
  const triggerDissolveAndComplete = useCallback(() => {
    if (isDissolvingRef.current) return;
    isDissolvingRef.current = true;
    clearAllTimers();
    setPhase('dissolving');

    try {
      sessionStorage.setItem('snehalayaa_welcome_shown', 'true');
    } catch {
      // Ignore in restricted storage environments
    }

    const dissolveTimer = setTimeout(() => {
      if (hasCompletedRef.current) return;
      hasCompletedRef.current = true;
      if (onComplete) {
        onComplete();
      }
    }, DOORS_TIMELINE.dissolveDuration);

    timersRef.current.push(dissolveTimer);
  }, [clearAllTimers, onComplete]);

  const handleSkipClick = useCallback(() => {
    if (onSkip) {
      onSkip();
    }
    triggerDissolveAndComplete();
  }, [onSkip, triggerDissolveAndComplete]);

  // Welcome Timeline Execution
  useEffect(() => {
    if (isLoginVariant) return;

    if (shouldReduceMotion) {
      // Reduced motion: skip door slide, show welcome stage immediately, dissolve after 2000ms
      setPhase('welcome_content');
      setShowContent(true);
      setShowSkip(true);

      // Navigate behind immediately
      router.replace(targetDestination);
      refreshUser().catch(() => {});

      const timer = setTimeout(() => {
        triggerDissolveAndComplete();
      }, DOORS_TIMELINE.reducedMotionHold);
      timersRef.current.push(timer);
      return clearAllTimers;
    }

    // Step 1 (150ms): Call router.replace("/") while doors are completely closed
    const routeTimer = setTimeout(() => {
      router.replace(targetDestination);
      refreshUser().catch(() => {});
    }, DOORS_TIMELINE.routeReplace);
    timersRef.current.push(routeTimer);

    // Step 2 (350ms): Doors begin sliding apart
    const doorTimer = setTimeout(() => {
      setPhase('doors_parting');
      if (onDoorsOpen) onDoorsOpen();
    }, DOORS_TIMELINE.doorsPartStart);
    timersRef.current.push(doorTimer);

    // Step 3 (400ms): Skip button becomes available
    const skipTimer = setTimeout(() => {
      setShowSkip(true);
    }, DOORS_TIMELINE.skipVisible);
    timersRef.current.push(skipTimer);

    // Step 4 (1000ms): Welcome content lifts and fades in
    const contentTimer = setTimeout(() => {
      setPhase('welcome_content');
      setShowContent(true);
      enterBtnRef.current?.focus();
    }, DOORS_TIMELINE.welcomeContentDelay * 1000);
    timersRef.current.push(contentTimer);

    // Step 5 (3000ms): Auto-advance initiates dissolve
    const autoAdvanceTimer = setTimeout(() => {
      triggerDissolveAndComplete();
    }, DOORS_TIMELINE.holdEnd);
    timersRef.current.push(autoAdvanceTimer);

    return clearAllTimers;
  }, [
    isLoginVariant,
    shouldReduceMotion,
    router,
    targetDestination,
    refreshUser,
    onDoorsOpen,
    triggerDissolveAndComplete,
    clearAllTimers,
  ]);

  // Keyboard accessibility: Escape to skip, Tab to cycle focus inside overlay
  useEffect(() => {
    if (isLoginVariant) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleSkipClick();
      } else if (e.key === 'Tab') {
        const focusable = containerRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLoginVariant, handleSkipClick]);

  // =========================================================================
  // VARIANT 1: LOGIN ICON CURTAIN PARTING (EXACTLY MATCHING EXISTING MODAL)
  // =========================================================================
  if (isLoginVariant) {
    if (shouldReduceMotion) return null;

    return (
      <div className="fixed inset-0 pointer-events-none z-50 flex overflow-hidden">
        {/* Left Saree Draped Panel */}
        <motion.div
          initial={{ x: '0%', skewY: 0 }}
          animate={{ x: '-102%', skewY: -0.6 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
          }}
          transition={{
            delay: 0.32,
            duration: 0.75,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative w-[50.5vw] h-full shadow-[30px_0_70px_rgba(0,0,0,0.95)] overflow-hidden border-r-2 border-[#DFBD4F]"
        >
          <img
            src={assetPath('/assets/curtain/curtain-left.jpg')}
            alt="Left Saree Curtain"
            className="absolute inset-0 w-full h-full object-cover object-right select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#24040A]/35 via-transparent to-[#DFBD4F]/10 pointer-events-none" />
          <div className="absolute top-0 right-0 bottom-0 w-12 bg-gradient-to-l from-black/50 via-black/20 to-transparent pointer-events-none" />
        </motion.div>

        {/* Right Saree Draped Panel */}
        <motion.div
          initial={{ x: '0%', skewY: 0 }}
          animate={{ x: '102%', skewY: 0.6 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
          }}
          transition={{
            delay: 0.32,
            duration: 0.75,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative w-[50.5vw] -ml-[1vw] h-full shadow-[-30px_0_70px_rgba(0,0,0,0.95)] overflow-hidden border-l-2 border-[#DFBD4F]"
        >
          <img
            src={assetPath('/assets/curtain/curtain-right.jpg')}
            alt="Right Saree Curtain"
            className="absolute inset-0 w-full h-full object-cover object-left select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#24040A]/35 via-transparent to-[#DFBD4F]/10 pointer-events-none" />
          <div className="absolute top-0 left-0 bottom-0 w-12 bg-gradient-to-r from-black/50 via-black/20 to-transparent pointer-events-none" />
        </motion.div>

        {/* Central Royal Medallion Seal */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{
            scale: [0.85, 1, 1.03, 1.18],
            opacity: [0, 1, 1, 0],
          }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{
            times: [0, 0.2, 0.45, 1],
            duration: 0.32 + 0.75 * 0.75,
            ease: 'easeInOut',
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-60 pointer-events-none flex flex-col items-center justify-center"
        >
          <motion.div
            animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-10 rounded-full bg-radial from-[#DFBD4F]/50 via-[#DFBD4F]/20 to-transparent blur-2xl pointer-events-none"
          />

          <div className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-48 md:h-48 rounded-full p-1.5 bg-gradient-to-b from-[#FFF2B2] via-[#DFBD4F] to-[#7A5A18] shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_50px_rgba(223,189,79,0.5)]">
            <div className="w-full h-full rounded-full overflow-hidden bg-[#24040A] relative flex items-center justify-center border-2 border-[#DFBD4F]">
              <img
                src={assetPath('/assets/curtain/royal-seal.jpg')}
                alt="Snehalayaa Royal Seal"
                className="w-full h-full object-cover scale-[1.08] select-none"
              />
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // VARIANT 2: WELCOME VARIANT (DOUBLE-DOOR SAREE INTRO FOR NEW PATRONS)
  // =========================================================================
  const isParted = phase === 'doors_parting' || phase === 'welcome_content' || phase === 'dissolving';
  const isDissolving = phase === 'dissolving';

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Snehalayaa Silks"
      className="fixed inset-0 z-[99999] overflow-hidden select-none"
    >
      {/* =====================================================================
          MAROON STAGE (Underneath doors, revealed upon parting, dissolves at end)
          ===================================================================== */}
      <motion.div
        animate={{
          opacity: isDissolving ? 0 : 1,
        }}
        transition={{
          duration: DOORS_TIMELINE.dissolveDuration / 1000,
          ease: 'easeInOut',
        }}
        className="absolute inset-0 z-0 overflow-hidden"
        style={{
          background: 'radial-gradient(circle at 50% 50%, #5A1022 0%, #2A050E 55%, #1E0309 100%)',
          boxShadow: 'inset 0 0 120px rgba(0, 0, 0, 0.85)',
        }}
      >
        {/* Subtle Jacquard Loom Texture Overlay */}
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: `
              repeating-linear-gradient(0deg, #F0CF7A 0px, #F0CF7A 1px, transparent 1px, transparent 20px),
              repeating-linear-gradient(90deg, #F0CF7A 0px, #F0CF7A 1px, transparent 1px, transparent 20px)
            `,
          }}
        />

        {/* Floating Gold Dust Particles */}
        {!shouldReduceMotion && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {DUST_PARTICLES.slice(0, isMobile ? 6 : 12).map((p) => (
              <div
                key={p.id}
                style={{
                  position: 'absolute',
                  left: p.left,
                  top: p.top,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, #FFF8EC 10%, #F0CF7A 70%, transparent 100%)',
                  boxShadow: '0 0 8px rgba(240, 207, 122, 0.75)',
                  animation: `floatDust ${p.duration}s ease-in-out infinite`,
                  animationDelay: `${p.delay}s`,
                  opacity: 0.65,
                }}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* =====================================================================
          DOUBLE SILK DOORS (Left & Right 50% panels meeting at 1px gold seam)
          ===================================================================== */}
      {!shouldReduceMotion && (
        <div className="absolute inset-0 pointer-events-none z-30 flex overflow-hidden">
          {/* Left Door Panel */}
          <motion.div
            initial={{ x: '0%', opacity: 1 }}
            animate={{
              x: isParted ? '-100%' : '0%',
              opacity: isParted ? [1, 1, 0] : 1,
            }}
            transition={{
              duration: DOORS_TIMELINE.doorsPartDuration,
              ease: [0.65, 0, 0.35, 1], // Smooth silk deceleration curve
              times: [0, 0.75, 1],
            }}
            style={{ willChange: 'transform' }}
            className="relative w-[50.2vw] h-full overflow-hidden border-r border-[#DFBD4F]/90 shadow-[inset_-16px_0_35px_rgba(0,0,0,0.7)]"
          >
            <img
              src={assetPath('/assets/curtain/curtain-left.jpg')}
              alt="Left Saree Panel"
              className="absolute inset-0 w-full h-full object-cover object-right select-none"
            />
            {/* Satin silk depth shading & seam shadow */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#24040A]/40 via-transparent to-black/35 pointer-events-none" />
            <div className="absolute top-0 right-0 bottom-0 w-16 bg-gradient-to-l from-black/60 via-black/20 to-transparent pointer-events-none" />
          </motion.div>

          {/* Right Door Panel */}
          <motion.div
            initial={{ x: '0%', opacity: 1 }}
            animate={{
              x: isParted ? '100%' : '0%',
              opacity: isParted ? [1, 1, 0] : 1,
            }}
            transition={{
              duration: DOORS_TIMELINE.doorsPartDuration,
              ease: [0.65, 0, 0.35, 1],
              times: [0, 0.75, 1],
            }}
            style={{ willChange: 'transform' }}
            className="relative w-[50.2vw] -ml-[0.4vw] h-full overflow-hidden border-l border-[#DFBD4F]/90 shadow-[inset_16px_0_35px_rgba(0,0,0,0.7)]"
          >
            <img
              src={assetPath('/assets/curtain/curtain-right.jpg')}
              alt="Right Saree Panel"
              className="absolute inset-0 w-full h-full object-cover object-left select-none"
            />
            {/* Satin silk depth shading & seam shadow */}
            <div className="absolute inset-0 bg-gradient-to-l from-[#24040A]/40 via-transparent to-black/35 pointer-events-none" />
            <div className="absolute top-0 left-0 bottom-0 w-16 bg-gradient-to-r from-black/60 via-black/20 to-transparent pointer-events-none" />
          </motion.div>
        </div>
      )}

      {/* =====================================================================
          GOLD MEDALLION (Sits at 57% left, 64% top on desktop, centered on mobile)
          ===================================================================== */}
      <div
        className={`absolute z-40 pointer-events-none transition-all duration-500 ${
          isMobile
            ? 'top-[26%] left-1/2 -translate-x-1/2 -translate-y-1/2'
            : 'top-[64%] left-[57%] -translate-x-1/2 -translate-y-1/2'
        }`}
      >
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{
            scale: isDissolving ? 0.9 : [0.6, 1],
            opacity: isDissolving ? 0 : 1,
          }}
          transition={{
            duration: isDissolving ? 0.5 : DOORS_TIMELINE.medallionInDuration,
            ease: 'easeOut',
          }}
          className="relative flex items-center justify-center"
        >
          {/* Initial halo ripple expansion once (0.12s to 0.4s) */}
          <motion.div
            initial={{ scale: 1, opacity: 0.38 }}
            animate={{
              scale: isDissolving ? [1, 2.8] : [1, 2.2],
              opacity: isDissolving ? [0.45, 0] : [0.38, 0],
            }}
            transition={{
              duration: isDissolving ? 0.6 : 0.65,
              ease: 'easeOut',
            }}
            className="absolute -inset-8 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(240, 207, 122, 0.45) 0%, rgba(201, 162, 75, 0.2) 45%, transparent 70%)',
            }}
          />

          {/* Dissolve secondary ripple ring */}
          {isDissolving && (
            <motion.div
              initial={{ scale: 1, opacity: 0.35 }}
              animate={{ scale: 3.4, opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: 'easeOut' }}
              className="absolute -inset-8 rounded-full border-2 border-[#F0CF7A]/60 pointer-events-none"
            />
          )}

          {/* Soft 2.4s breathing glow during hold phase */}
          <motion.div
            animate={{
              scale: [1, 1.12, 1],
              opacity: [0.35, 0.65, 0.35],
            }}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute -inset-6 rounded-full blur-xl pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(223, 189, 79, 0.6) 0%, transparent 70%)',
            }}
          />

          {/* Medallion Frame */}
          <div
            className={`relative rounded-full p-1 sm:p-1.5 bg-gradient-to-b from-[#FFF2B2] via-[#DFBD4F] to-[#7A5A18] shadow-[0_22px_55px_rgba(0,0,0,0.92),0_0_45px_rgba(223,189,79,0.48)] ${
              isMobile ? 'w-20 h-20 sm:w-24 sm:h-24' : 'w-36 h-36 md:w-44 md:h-44'
            }`}
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-[#24040A] relative flex items-center justify-center border-2 border-[#DFBD4F]">
              <img
                src={assetPath('/assets/curtain/royal-seal.jpg')}
                alt="Snehalayaa Royal Seal"
                className="w-full h-full object-cover scale-[1.08] select-none"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* =====================================================================
          TOP HEADER CONTROLS: Brand Hallmark & Skip Button
          ===================================================================== */}
      <header className="relative z-50 w-full px-6 sm:px-10 lg:px-14 pt-6 sm:pt-8 flex items-center justify-between pointer-events-auto">
        {/* Subtle Silk Hallmark Badge */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: isDissolving ? 0 : 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-[#F0CF7A]/30 text-[10px] font-heading font-medium tracking-[0.16em] uppercase text-[#F0CF7A]"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#F0CF7A] animate-pulse" />
          <span>Pure Silk Mark Certified Heritage</span>
        </motion.div>

        {/* Skip Link (Appears at 400ms, visible gold focus ring) */}
        {showSkip && (
          <motion.button
            type="button"
            onClick={handleSkipClick}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: isDissolving ? 0 : 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-black/45 hover:bg-black/65 border border-[#F0CF7A]/35 hover:border-[#F0CF7A] text-xs font-heading font-semibold tracking-[0.16em] uppercase text-[#FFF8EC] hover:text-[#F0CF7A] transition-all cursor-pointer backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0CF7A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E0309] shadow-sm hover:scale-105 active:scale-95"
            aria-label="Skip introduction and proceed to store"
          >
            <span>Skip</span>
            <span aria-hidden="true">→</span>
          </motion.button>
        )}
      </header>

      {/* =====================================================================
          WELCOME STAGE CONTENT (1000ms - 1500ms fade & 12px lift)
          ===================================================================== */}
      <main
        className="relative z-40 flex-1 flex flex-col justify-center px-6 sm:px-10 lg:px-16 max-w-5xl mx-auto w-full py-8 pointer-events-auto"
        aria-live="polite"
      >
        <AnimatePresence>
          {showContent && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: isDissolving ? 0 : 1,
                y: isDissolving ? -8 : 0,
              }}
              transition={{
                duration: isDissolving ? 0.45 : DOORS_TIMELINE.welcomeContentDuration,
                ease: 'easeOut',
              }}
              className={`flex flex-col text-center ${
                isMobile
                  ? 'items-center mt-28'
                  : 'items-center md:items-start md:text-left max-w-xl'
              }`}
            >
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2 mb-2.5 sm:mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E6C36A] shadow-[0_0_8px_#E6C36A]" />
                <span className="text-[11px] sm:text-xs font-heading font-semibold uppercase tracking-[0.25em] text-[#E6C36A]">
                  WELCOME TO SNEHALAYAA
                </span>
                <span className="w-8 sm:w-12 h-[1px] bg-gradient-to-r from-[#E6C36A] to-transparent ml-1" />
              </div>

              {/* Heading */}
              <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-normal text-[#FFF8EC] tracking-tight leading-[1.18] drop-shadow-md text-balance">
                {welcomeHeading}
              </h1>

              {/* Subline */}
              <p className="font-sans text-xs sm:text-sm md:text-base text-[#FFF8EC]/85 font-light mt-3 sm:mt-4 max-w-md leading-relaxed drop-shadow">
                Your account is ready. Explore handwoven Kanchipuram silks made for you.
              </p>

              {/* Action Button: "Enter the store" */}
              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                <button
                  ref={enterBtnRef}
                  type="button"
                  onClick={triggerDissolveAndComplete}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#DFBD4F] via-[#F0CF7A] to-[#C9A24B] text-[#3A1E10] font-heading font-bold text-xs uppercase tracking-[0.16em] shadow-[0_6px_25px_rgba(240,207,122,0.45)] hover:shadow-[0_8px_32px_rgba(240,207,122,0.65)] hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0CF7A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E0309] group"
                >
                  <span>Enter the store</span>
                  <ArrowRight className="w-4 h-4 text-[#3A1E10] group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Subtle Esc shortcut hint */}
                <span className="text-[11px] font-sans text-[#FFF8EC]/60 hidden sm:inline-block ml-1">
                  Press{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-black/35 border border-white/20 text-[#F0CF7A] font-mono text-[10px]">
                    Esc
                  </kbd>{' '}
                  to skip
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* =====================================================================
          FOOTER CREDITS
          ===================================================================== */}
      <footer className="relative z-40 w-full px-6 sm:px-10 lg:px-14 pb-5 sm:pb-7 flex items-center justify-between text-[11px] text-[#FFF8EC]/65 font-sans pointer-events-none">
        <div>
          <span>Kanchipuram • Arani • Varanasi Weaves</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#DFBD4F]" />
          <span>Handcrafted Pure Silk Mark Heritage</span>
        </div>
      </footer>

      {/* Floating Gold Dust Keyframe */}
      <style jsx>{`
        @keyframes floatDust {
          0% {
            transform: translateY(0px) translateX(0px);
            opacity: 0;
          }
          20% {
            opacity: 0.75;
          }
          50% {
            transform: translateY(-45px) translateX(10px);
            opacity: 0.85;
          }
          80% {
            opacity: 0.45;
          }
          100% {
            transform: translateY(-95px) translateX(-6px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default SareeDoorsIntro;

