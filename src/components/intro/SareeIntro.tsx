'use client';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { assetPath } from '@/lib/assetPath';

export interface SareeIntroProps {
  variant: 'login' | 'welcome' | 'admin' | 'customer';
  firstName?: string;
  returnUrl?: string;
  onComplete: () => void;
  onSkip?: () => void;
}

// Deterministic floating gold dust particles (prevents hydration mismatch)
const DUST_PARTICLES = [
  { id: 1, left: '8%', top: '75%', size: 2, delay: 0.2, duration: 4.8 },
  { id: 2, left: '16%', top: '85%', size: 2.5, delay: 0.8, duration: 5.2 },
  { id: 3, left: '24%', top: '65%', size: 1.5, delay: 1.4, duration: 4.2 },
  { id: 4, left: '32%', top: '80%', size: 3, delay: 0.5, duration: 5.6 },
  { id: 5, left: '41%', top: '70%', size: 2, delay: 1.1, duration: 4.5 },
  { id: 6, left: '50%', top: '90%', size: 2.5, delay: 0.3, duration: 5.0 },
  { id: 7, left: '58%', top: '78%', size: 1.5, delay: 1.7, duration: 4.6 },
  { id: 8, left: '67%', top: '82%', size: 3, delay: 0.9, duration: 5.4 },
  { id: 9, left: '76%', top: '68%', size: 2, delay: 1.3, duration: 4.3 },
  { id: 10, left: '85%', top: '88%', size: 2.5, delay: 0.6, duration: 5.1 },
  { id: 11, left: '92%', top: '74%', size: 1.5, delay: 1.5, duration: 4.7 },
  { id: 12, left: '12%', top: '45%', size: 2, delay: 2.0, duration: 4.9 },
  { id: 13, left: '28%', top: '50%', size: 2.5, delay: 2.3, duration: 5.3 },
  { id: 14, left: '46%', top: '40%', size: 1.5, delay: 2.1, duration: 4.4 },
  { id: 15, left: '63%', top: '52%', size: 2.5, delay: 2.5, duration: 5.0 },
  { id: 16, left: '79%', top: '44%', size: 3, delay: 1.9, duration: 5.5 },
  { id: 17, left: '88%', top: '58%', size: 2, delay: 2.7, duration: 4.8 },
  { id: 18, left: '38%', top: '30%', size: 2, delay: 2.9, duration: 4.5 },
  { id: 19, left: '54%', top: '25%', size: 2.5, delay: 3.1, duration: 4.9 },
  { id: 20, left: '72%', top: '35%', size: 1.8, delay: 2.4, duration: 5.2 },
];

export const SareeIntro: React.FC<SareeIntroProps> = ({
  variant,
  firstName,
  returnUrl,
  onComplete,
  onSkip,
}) => {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [isDismissing, setIsDismissing] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const continueBtnRef = useRef<HTMLButtonElement>(null);
  const autoAdvanceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hasFinishedRef = useRef(false);

  const isLogin = variant === 'login' || variant === 'admin';
  const isWelcome = !isLogin;
  const sessionKey = isLogin ? 'snehalayaa_admin_intro_seen' : 'snehalayaa_welcome_shown';

  // Format recipient first name: first word of full name
  const cleanFirstName = firstName?.trim() ? firstName.trim().split(' ')[0] : '';
  const welcomeHeading = cleanFirstName
    ? `Welcome to the Family, ${cleanFirstName}`
    : 'Welcome to the Family';

  // Body scroll lock and cleanup
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleFinish = useCallback(
    (customDestination?: string) => {
      if (hasFinishedRef.current) return;
      hasFinishedRef.current = true;
      setIsDismissing(true);

      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }

      try {
        sessionStorage.setItem(sessionKey, 'true');
      } catch {
        // Ignore in restricted environments
      }

      const targetPath =
        customDestination ||
        (isWelcome ? returnUrl || '/' : returnUrl || (isLogin ? undefined : '/'));

      setTimeout(
        () => {
          onComplete();
          if (targetPath) {
            router.replace(targetPath);
            router.refresh();
          }
        },
        shouldReduceMotion ? 50 : 550
      );
    },
    [onComplete, shouldReduceMotion, sessionKey, isWelcome, isLogin, returnUrl, router]
  );

  const handleSkip = useCallback(() => {
    if (hasFinishedRef.current) return;
    if (onSkip) {
      hasFinishedRef.current = true;
      setIsDismissing(true);

      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }

      try {
        sessionStorage.setItem(sessionKey, 'true');
      } catch {
        // Ignore
      }

      const targetPath = isWelcome ? returnUrl || '/' : undefined;

      setTimeout(
        () => {
          onSkip();
          if (targetPath) {
            router.replace(targetPath);
            router.refresh();
          }
        },
        shouldReduceMotion ? 50 : 550
      );
    } else {
      handleFinish();
    }
  }, [onSkip, handleFinish, sessionKey, isWelcome, returnUrl, router, shouldReduceMotion]);

  // Keyboard shortcut (Escape to skip) and accessibility focus trap
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip();
      } else if (e.key === 'Tab') {
        const focusable = containerRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
  }, [handleSkip]);

  // Gentle desktop mouse parallax (disabled on touch devices & tablet/mobile)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType === 'touch' || window.innerWidth < 1024) return;
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const normX = (clientX / innerWidth - 0.5) * 2;
    const normY = (clientY / innerHeight - 0.5) * 2;
    setParallax({
      x: Math.round(normX * 8),
      y: Math.round(normY * 6),
    });
  };

  // Auto-advance:
  // For welcome variant: ~4s after final state settles (7250ms normal, 3000ms reduced motion)
  // For login variant: 45000ms so admin is not rushed
  useEffect(() => {
    const timeoutDuration = isWelcome
      ? shouldReduceMotion
        ? 3000
        : 7250
      : 45000;

    autoAdvanceTimerRef.current = setTimeout(() => {
      handleFinish();
    }, timeoutDuration);

    return () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
    };
  }, [handleFinish, isWelcome, shouldReduceMotion]);

  // Focus the primary button for keyboard accessibility after initial reveal
  useEffect(() => {
    const timer = setTimeout(
      () => {
        continueBtnRef.current?.focus();
      },
      shouldReduceMotion ? 100 : 2600
    );
    return () => clearTimeout(timer);
  }, [shouldReduceMotion]);

  return (
    <AnimatePresence>
      {!isDismissing && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: shouldReduceMotion ? 1 : 1.02,
            transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
          }}
          onPointerMove={handlePointerMove}
          className="fixed inset-0 z-[99999] bg-[#22050B] text-[#FFF8EC] select-none overflow-hidden flex flex-col justify-between"
          role="dialog"
          aria-modal="true"
          aria-label={
            isLogin
              ? 'Admin Portal Cinematic Introduction: The Loom Awakens'
              : 'Welcome to Snehalayaa Silks: The Loom Awakens'
          }
        >
          {/* ================================================================
              PHASE 1: BACKGROUND BASE & TRADITIONAL WOVEN TEXTURE
              ================================================================ */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#3B0A14] via-[#2A050D] to-[#1A0307] z-0" />

          {/* Traditional Woven Jacquard Loom Grid Texture Overlay (Low Opacity) */}
          <div
            className="absolute inset-0 opacity-[0.07] pointer-events-none z-1"
            style={{
              backgroundImage: `
                repeating-linear-gradient(0deg, #F0CF7A 0px, #F0CF7A 1px, transparent 1px, transparent 16px),
                repeating-linear-gradient(90deg, #F0CF7A 0px, #F0CF7A 1px, transparent 1px, transparent 16px)
              `,
            }}
          />

          {/* Central Radial Golden Glow */}
          <motion.div
            initial={{ opacity: shouldReduceMotion ? 0.35 : 0, scale: 0.8 }}
            animate={{ opacity: 0.35, scale: 1.15 }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full pointer-events-none z-1"
            style={{
              background:
                'radial-gradient(circle, rgba(240, 207, 122, 0.28) 0%, rgba(201, 162, 75, 0.12) 45%, transparent 70%)',
            }}
          />

          {/* ================================================================
              PHASE 2: FULL-BLEED PALLU-STYLE SAREE IMAGE UNFURL & KEN BURNS
              ================================================================ */}
          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 1, scale: 1, clipPath: 'inset(0 0% 0 0)' }
                : { opacity: 0.85, scale: 1.08, clipPath: 'inset(0 100% 0 0)' }
            }
            animate={{
              opacity: 1,
              scale: 1,
              clipPath: 'inset(0 0% 0 0)',
            }}
            transition={{
              duration: shouldReduceMotion ? 0.01 : 1.6,
              delay: shouldReduceMotion ? 0 : 0.8,
              ease: [0.16, 1, 0.3, 1], // Soft silk-cloth ease
            }}
            style={{
              transform: `translate3d(${-parallax.x}px, ${-parallax.y}px, 0)`,
              transition: 'transform 0.15s ease-out',
            }}
            className="absolute inset-0 w-full h-full z-2 overflow-hidden"
          >
            <Image
              src={assetPath('/assets/images/categories/bridal-collection.jpg')}
              alt="Authentic Snehalayaa Handwoven Silk Saree Drape"
              fill
              priority
              sizes="100vw"
              quality={88}
              className="object-cover object-[center_35%] filter brightness-95"
            />

            {/* Directional Silk Overlays */}
            {/* Bottom gradient: Keeps image bright and rich while ensuring text & buttons have high contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#22050B] via-[#22050B]/60 to-transparent z-10 pointer-events-none" />

            {/* Login/Admin-only left-side contrast shade (keeps admin copy legible, while welcome variant remains bright) */}
            {isLogin && (
              <div className="absolute inset-0 hidden md:block bg-gradient-to-r from-[#22050B]/95 via-[#3B0A14]/75 to-transparent z-10 pointer-events-none" />
            )}
          </motion.div>

          {/* ================================================================
              PHASE 3: SILK SHIMMER SWEEP (Diagonal Light Passing Over Silk)
              ================================================================ */}
          {!shouldReduceMotion && (
            <motion.div
              initial={{ x: '-130%', opacity: 0 }}
              animate={{
                x: '230%',
                opacity: [0, 0.5, 0],
              }}
              transition={{
                duration: 1.5,
                delay: 1.7,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute inset-0 pointer-events-none -skew-x-12 bg-gradient-to-r from-transparent via-[#F0CF7A]/35 to-transparent z-3"
            />
          )}

          {/* ================================================================
              PHASE 4: SVG GOLD ZARI LOOM THREADS (WARP & WEFT DRAWING)
              ================================================================ */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-4"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="goldThreadGradX" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C9A24B" stopOpacity="0" />
                <stop offset="25%" stopColor="#F0CF7A" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#FFF8EC" stopOpacity="0.9" />
                <stop offset="75%" stopColor="#F0CF7A" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#C9A24B" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="goldThreadGradY" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#C9A24B" stopOpacity="0" />
                <stop offset="25%" stopColor="#F0CF7A" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#FFF8EC" stopOpacity="0.85" />
                <stop offset="75%" stopColor="#F0CF7A" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#C9A24B" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal Weft Threads (Animated Stroke Drawing) */}
            {[20, 38, 58, 78].map((yPercent, idx) => (
              <motion.line
                key={`h-thread-${idx}`}
                x1="0%"
                y1={`${yPercent}%`}
                x2="100%"
                y2={`${yPercent}%`}
                stroke="url(#goldThreadGradX)"
                strokeWidth={idx === 1 ? 1.5 : 1}
                strokeDasharray="2000"
                initial={
                  shouldReduceMotion
                    ? { strokeDashoffset: 0, opacity: 0.5 }
                    : { strokeDashoffset: 2000, opacity: 0.8 }
                }
                animate={{ strokeDashoffset: 0, opacity: [0, 0.85, 0.45] }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 1.3,
                  delay: shouldReduceMotion ? 0 : 0.15 + idx * 0.12,
                  ease: 'easeInOut',
                }}
              />
            ))}

            {/* Vertical Warp Threads (Animated Stroke Drawing) */}
            {[14, 28, 44, 60, 74, 88].map((xPercent, idx) => (
              <motion.line
                key={`v-thread-${idx}`}
                x1={`${xPercent}%`}
                y1="0%"
                x2={`${xPercent}%`}
                y2="100%"
                stroke="url(#goldThreadGradY)"
                strokeWidth={idx === 2 ? 1.5 : 1}
                strokeDasharray="2000"
                initial={
                  shouldReduceMotion
                    ? { strokeDashoffset: 0, opacity: 0.5 }
                    : { strokeDashoffset: 2000, opacity: 0.8 }
                }
                animate={{ strokeDashoffset: 0, opacity: [0, 0.85, 0.45] }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 1.4,
                  delay: shouldReduceMotion ? 0 : 0.25 + idx * 0.1,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </svg>

          {/* ================================================================
              PHASE 5: FLOATING GOLD DUST PARTICLES (CSS Animation)
              Reduced on tablet/mobile for silky 60fps performance
              ================================================================ */}
          {!shouldReduceMotion && (
            <div className="absolute inset-0 pointer-events-none z-5 overflow-hidden">
              {DUST_PARTICLES.slice(0, typeof window !== 'undefined' && window.innerWidth < 768 ? 8 : 20).map(
                (particle) => (
                  <div
                    key={particle.id}
                    style={{
                      position: 'absolute',
                      left: particle.left,
                      top: particle.top,
                      width: `${particle.size}px`,
                      height: `${particle.size}px`,
                      borderRadius: '50%',
                      background: 'radial-gradient(circle, #FFF8EC 10%, #F0CF7A 70%, transparent 100%)',
                      boxShadow: '0 0 8px rgba(240, 207, 122, 0.8)',
                      animation: `floatDustParticle ${particle.duration}s ease-in-out infinite`,
                      animationDelay: `${particle.delay}s`,
                      opacity: 0.7,
                    }}
                  />
                )
              )}
            </div>
          )}

          {/* ================================================================
              TOP HEADER CONTROLS: Brand Hallmark & Skip Button
              ================================================================ */}
          <header className="relative z-20 w-full px-6 sm:px-10 lg:px-14 pt-6 sm:pt-8 flex items-center justify-between">
            {/* Subtle Zari Authenticity Badge */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: shouldReduceMotion ? 0 : 0.3 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/35 backdrop-blur-md border border-[#F0CF7A]/30 text-[10px] font-heading font-medium tracking-[0.16em] uppercase text-[#F0CF7A]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#F0CF7A] animate-pulse" />
              <span>
                {isLogin ? 'Silk Mark Administrative Gateway' : 'Pure Silk Mark Certified Heritage'}
              </span>
            </motion.div>

            {/* Accessible Skip Button (Visible from start, focusable with visible gold ring) */}
            <motion.button
              type="button"
              onClick={handleSkip}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: shouldReduceMotion ? 0 : 0.2 }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-black/40 hover:bg-black/60 border border-[#F0CF7A]/30 hover:border-[#F0CF7A] text-xs font-heading font-semibold tracking-[0.16em] uppercase text-[#FFF8EC] hover:text-[#F0CF7A] transition-all cursor-pointer backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0CF7A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#22050B] shadow-sm hover:scale-105 active:scale-95"
              aria-label={
                isLogin
                  ? 'Skip introduction and proceed to login form'
                  : 'Skip introduction and proceed to store'
              }
            >
              <span>Skip</span>
              <span aria-hidden="true">→</span>
            </motion.button>
          </header>

          {/* ================================================================
              MAIN COMPOSITION: Lotus Mandala, Logo & Staggered Typography
              Desktop: Text on left, logo centered.
              Mobile/Tablet: Centered stacked content.
              ================================================================ */}
          <main className="relative z-20 flex-1 flex flex-col justify-center px-6 sm:px-10 lg:px-16 max-w-7xl mx-auto w-full py-6">
            <div
              style={{
                transform: `translate3d(${parallax.x * 0.7}px, ${parallax.y * 0.7}px, 0)`,
                transition: 'transform 0.15s ease-out',
              }}
              className="flex flex-col items-center md:items-start text-center md:text-left max-w-2xl"
            >
              {/* Lotus Mandala Emblem with White Logo */}
              <div className="relative mb-6 sm:mb-8 flex items-center justify-center">
                {/* Sacred Lotus Mandala Ring Outline (SVG Self-Drawing) */}
                <svg
                  viewBox="0 0 160 160"
                  className="w-28 h-28 sm:w-36 sm:h-36 text-[#F0CF7A] drop-shadow-[0_0_16px_rgba(240,207,122,0.45)] pointer-events-none"
                >
                  {/* Concentric Gold Rings */}
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="72"
                    fill="none"
                    stroke="#F0CF7A"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    initial={
                      shouldReduceMotion
                        ? { pathLength: 1, opacity: 0.7 }
                        : { pathLength: 0, opacity: 0 }
                    }
                    animate={{ pathLength: 1, opacity: 0.75 }}
                    transition={{
                      duration: 1.4,
                      delay: shouldReduceMotion ? 0 : 1.2,
                      ease: 'easeOut',
                    }}
                  />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    stroke="#E6C36A"
                    strokeWidth="1"
                    initial={
                      shouldReduceMotion
                        ? { pathLength: 1, opacity: 0.6 }
                        : { pathLength: 0, opacity: 0 }
                    }
                    animate={{ pathLength: 1, opacity: 0.6 }}
                    transition={{
                      duration: 1.2,
                      delay: shouldReduceMotion ? 0 : 1.4,
                      ease: 'easeOut',
                    }}
                  />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="48"
                    fill="none"
                    stroke="#F0CF7A"
                    strokeWidth="0.8"
                    strokeDasharray="2 3"
                    initial={
                      shouldReduceMotion
                        ? { pathLength: 1, opacity: 0.5 }
                        : { pathLength: 0, opacity: 0 }
                    }
                    animate={{ pathLength: 1, opacity: 0.5 }}
                    transition={{
                      duration: 1.0,
                      delay: shouldReduceMotion ? 0 : 1.5,
                      ease: 'easeOut',
                    }}
                  />

                  {/* 8-Petal Sacred Lotus Silhouette Paths */}
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                    <motion.path
                      key={angle}
                      d="M 80 80 Q 75 35 80 20 Q 85 35 80 80 Z"
                      fill="none"
                      stroke="#F0CF7A"
                      strokeWidth="1.2"
                      transform={`rotate(${angle} 80 80)`}
                      initial={
                        shouldReduceMotion
                          ? { pathLength: 1, opacity: 0.65 }
                          : { pathLength: 0, opacity: 0 }
                      }
                      animate={{ pathLength: 1, opacity: 0.65 }}
                      transition={{
                        duration: shouldReduceMotion ? 0.01 : 1.2,
                        delay: shouldReduceMotion ? 0 : 1.5 + i * 0.06,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
                </svg>

                {/* Central Snehalayaa Silks Brand Mark Logo */}
                <motion.div
                  initial={
                    shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.88 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.01 : 0.8,
                    delay: shouldReduceMotion ? 0 : 1.8,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute inset-0 flex items-center justify-center p-3"
                >
                  <Image
                    src={assetPath('/assets/images/snehalayaa-logo-white.png')}
                    alt="Snehalayaa Silks"
                    width={220}
                    height={55}
                    priority
                    className="h-10 sm:h-12 w-auto object-contain drop-shadow-[0_4px_18px_rgba(240,207,122,0.45)]"
                  />
                </motion.div>
              </div>

              {/* Eyebrow Label */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.6,
                  delay: shouldReduceMotion ? 0 : 2.1,
                  ease: 'easeOut',
                }}
                className="inline-flex items-center gap-2 mb-2.5 sm:mb-3"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#F0CF7A] shadow-[0_0_8px_#F0CF7A]" />
                <span className="text-[11px] sm:text-xs font-heading font-semibold uppercase tracking-[0.28em] text-[#F0CF7A]">
                  {isLogin ? 'ADMIN CONSOLE' : 'WELCOME TO SNEHALAYAA'}
                </span>
                <span className="w-8 sm:w-12 h-[1px] bg-gradient-to-r from-[#F0CF7A] to-transparent ml-1" />
              </motion.div>

              {/* Main Heading */}
              <motion.h1
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.75,
                  delay: shouldReduceMotion ? 0 : 2.25,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-normal text-[#FFF8EC] tracking-tight leading-[1.15] drop-shadow-md text-balance"
              >
                {isLogin ? 'Welcome back to the Loom' : welcomeHeading}
              </motion.h1>

              {/* Editorial Subline */}
              <motion.p
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 0.85, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.65,
                  delay: shouldReduceMotion ? 0 : 2.45,
                  ease: 'easeOut',
                }}
                className="font-sans text-xs sm:text-sm md:text-base text-[#FFF8EC] font-light mt-3 sm:mt-4 max-w-[500px] leading-relaxed drop-shadow"
              >
                {isLogin
                  ? 'Manage collections, orders and bespoke requests.'
                  : 'Your account is ready. Explore handwoven Kanchipuram silks made for you.'}
              </motion.p>

              {/* Action Button: "Enter the store" for welcome variant */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.6,
                  delay: shouldReduceMotion ? 0 : 2.65,
                  ease: 'easeOut',
                }}
                className="mt-7 sm:mt-9 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
              >
                <button
                  ref={continueBtnRef}
                  type="button"
                  onClick={() => handleFinish()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#DFBD4F] via-[#F0CF7A] to-[#C9A24B] text-[#3A1E10] font-heading font-bold text-xs uppercase tracking-[0.16em] shadow-[0_6px_25px_rgba(240,207,122,0.45)] hover:shadow-[0_8px_32px_rgba(240,207,122,0.65)] hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0CF7A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#22050B] group"
                >
                  <span>{isLogin ? 'Continue to sign in' : 'Enter the store'}</span>
                  <ArrowRight className="w-4 h-4 text-[#3A1E10] group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Keyboard shortcut indicator */}
                <span className="text-[11px] font-sans text-[#FFF8EC]/60 hidden sm:inline-block ml-1">
                  Press{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-black/30 border border-white/20 text-[#F0CF7A] font-mono text-[10px]">
                    Esc
                  </kbd>{' '}
                  to skip
                </span>
              </motion.div>
            </div>
          </main>

          {/* ================================================================
              FOOTER CREDITS
              ================================================================ */}
          <footer className="relative z-20 w-full px-6 sm:px-10 lg:px-14 pb-5 sm:pb-7 flex items-center justify-between text-[11px] text-[#FFF8EC]/65 font-sans">
            <div>
              <span>Kanchipuram • Arani • Varanasi Weaves</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#F0CF7A]" />
              <span>Handcrafted Pure Silk Mark Heritage</span>
            </div>
          </footer>

          {/* Inline CSS Animation Keyframe for Floating Gold Dust */}
          <style jsx>{`
            @keyframes floatDustParticle {
              0% {
                transform: translateY(0px) translateX(0px);
                opacity: 0;
              }
              25% {
                opacity: 0.8;
              }
              50% {
                transform: translateY(-50px) translateX(12px);
                opacity: 0.9;
              }
              75% {
                opacity: 0.5;
              }
              100% {
                transform: translateY(-110px) translateX(-8px);
                opacity: 0;
              }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SareeIntro;
