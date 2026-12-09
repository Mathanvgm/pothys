'use client';
import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';

export interface IconRect {
  top: number;
  left: number;
  width: number;
  height: number;
  right?: number;
  bottom?: number;
}

interface AuthPortalContextType {
  isOpen: boolean;
  originRect: IconRect | null;
  activeTab: 'signin' | 'signup';
  soundEnabled: boolean;
  welcomeIntro: { isOpen: boolean; firstName?: string; returnUrl?: string } | null;
  openAuthPortal: (rect?: DOMRect | IconRect | null, tab?: 'signin' | 'signup') => void;
  closeAuthPortal: () => void;
  setActiveTab: (tab: 'signin' | 'signup') => void;
  toggleSound: () => void;
  playSilkChime: () => void;
  setTriggerElement: (el: HTMLElement | null) => void;
  restoreTriggerFocus: () => void;
  showWelcomeIntro: (firstName?: string, returnUrl?: string) => void;
  closeWelcomeIntro: () => void;
}

const AuthPortalContext = createContext<AuthPortalContextType | undefined>(undefined);

const SOUND_STORAGE_KEY = 'snehalayaa_portal_sound_enabled';

export const AuthPortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [originRect, setOriginRect] = useState<IconRect | null>(null);
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [welcomeIntro, setWelcomeIntro] = useState<{ isOpen: boolean; firstName?: string; returnUrl?: string } | null>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Load sound preference from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY);
      if (saved !== null) {
        setSoundEnabled(saved === 'true');
      }
    } catch {
      // Ignore in restricted environments
    }
  }, []);

  // Global listener for open-auth-portal events & URL query params (?auth=signin / ?auth=signup)
  useEffect(() => {
    const handleGlobalOpen = (e: Event) => {
      const customEvent = e as CustomEvent<{ rect?: DOMRect | IconRect; tab?: 'signin' | 'signup' }>;
      openAuthPortal(customEvent.detail?.rect, customEvent.detail?.tab || 'signin');
    };
    window.addEventListener('snehalayaa:open-auth-portal', handleGlobalOpen);

    // Check URL query parameters
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const authParam = urlParams.get('auth');
      if (authParam === 'signin' || authParam === 'signup') {
        openAuthPortal(null, authParam);
      }
    }

    return () => {
      window.removeEventListener('snehalayaa:open-auth-portal', handleGlobalOpen);
    };
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  // Delicate Web Audio API synthesized tanpura/silk chime
  const playSilkChime = useCallback(() => {
    if (!soundEnabled || typeof window === 'undefined') return;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new AudioCtx();
      }

      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;
      // Harmonics for a rich, warm meditative silk chime (C-sharp / Tanpura fundamental)
      const frequencies = [277.18, 415.3, 554.37, 830.61]; // C#4, G#4, C#5, G#5

      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);

        // Soft exponential decay
        const peakGain = 0.08 / (idx + 1);
        gain.gain.setValueAtTime(0.001, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(peakGain, now + idx * 0.04 + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 1.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 1.8);
      });
    } catch {
      // Audio playback fails silently if user has not interacted
    }
  }, [soundEnabled]);

  const openAuthPortal = useCallback(
    (rect?: DOMRect | IconRect | null, tab: 'signin' | 'signup' = 'signin') => {
      if (rect) {
        setOriginRect({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
          right: 'right' in rect ? rect.right : rect.left + rect.width,
          bottom: 'bottom' in rect ? rect.bottom : rect.top + rect.height,
        });
      } else {
        // Fallback default towards top-right header area
        if (typeof window !== 'undefined') {
          setOriginRect({
            top: 24,
            left: window.innerWidth - 64,
            width: 36,
            height: 36,
          });
        }
      }
      setActiveTab(tab);
      setIsOpen(true);
    },
    []
  );

  const closeAuthPortal = useCallback(() => {
    setIsOpen(false);
    setActiveTab('signin');
  }, []);

  const setTriggerElement = useCallback((el: HTMLElement | null) => {
    triggerElementRef.current = el;
  }, []);

  const restoreTriggerFocus = useCallback(() => {
    if (triggerElementRef.current) {
      triggerElementRef.current.focus();
    }
  }, []);

  const showWelcomeIntro = useCallback((firstName?: string, returnUrl?: string) => {
    setWelcomeIntro({ isOpen: true, firstName, returnUrl });
  }, []);

  const closeWelcomeIntro = useCallback(() => {
    setWelcomeIntro(null);
  }, []);

  return (
    <AuthPortalContext.Provider
      value={{
        isOpen,
        originRect,
        activeTab,
        soundEnabled,
        welcomeIntro,
        openAuthPortal,
        closeAuthPortal,
        setActiveTab,
        toggleSound,
        playSilkChime,
        setTriggerElement,
        restoreTriggerFocus,
        showWelcomeIntro,
        closeWelcomeIntro,
      }}
    >
      {children}
    </AuthPortalContext.Provider>
  );
};

export const useAuthPortal = (): AuthPortalContextType => {
  const context = useContext(AuthPortalContext);
  if (!context) {
    throw new Error('useAuthPortal must be used within an AuthPortalProvider');
  }
  return context;
};