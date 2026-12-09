'use client';
import React, { useState } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import { Sparkles, Check } from 'lucide-react';

export const Newsletter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubscribed(true);
      setEmail('');
      // Reset button after 2.5s
      setTimeout(() => {
        setIsSubscribed(false);
      }, 2500);
    }
  };

  // Stagger animation helper for content items
  const getItemVariants = (delay: number) => ({
    hidden: shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.5,
        delay: shouldReduceMotion ? 0 : delay,
        ease: 'easeOut' as const,
      },
    },
  });

  return (
    <section className="py-16 sm:py-24 bg-[#FAF7F0] relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Intimate Invitation Card Wrapper */}
        <motion.div
          initial={
            shouldReduceMotion
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 0, scale: 0.95, y: 24 }
          }
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.8,
            ease: 'easeOut',
          }}
          className="relative bg-[radial-gradient(circle_at_center,_#5A0F1D_0%,_#3A060F_100%)] text-cream-100 rounded-[28px] sm:rounded-[36px] p-8 sm:p-12 md:p-14 shadow-2xl shadow-[#3D0A12]/25 overflow-hidden"
        >
          {/* Delicate Inset Gold Keepsake Border */}
          <div className="absolute inset-3 sm:inset-4.5 rounded-[22px] sm:rounded-[28px] border border-gold/30 pointer-events-none" />

          {/* Corner Flourishes with Staggered Asynchronous Twinkle */}
          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : {
                    opacity: [0.6, 1, 0.6],
                    scale: [0.95, 1.1, 0.95],
                  }
            }
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute top-5 left-5 text-gold/45 pointer-events-none hidden sm:block"
          >
            <Sparkles className="w-4 h-4" />
          </motion.div>

          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : {
                    opacity: [0.6, 1, 0.6],
                    scale: [0.95, 1.1, 0.95],
                  }
            }
            transition={{
              duration: 3,
              delay: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute bottom-5 right-5 text-gold/45 pointer-events-none hidden sm:block"
          >
            <Sparkles className="w-4 h-4" />
          </motion.div>

          {/* Faint Traditional Background Texture with Subtle Drift Animation */}
          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : {
                    backgroundPosition: ['0px 0px', '32px 32px'],
                  }
            }
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#C9A227_1px,transparent_1px)] [background-size:16px_16px]"
          />

          {/* Card Content with Staggered Entrance */}
          <div className="relative z-10 max-w-xl mx-auto text-center">
            {/* 1. Gold Tracked Eyebrow */}
            <motion.p
              variants={getItemVariants(0.1)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.3 }}
              className="text-[11px] uppercase tracking-[0.3em] text-gold font-semibold mb-2.5 font-body"
            >
              THE PRIVATE SALON
            </motion.p>

            {/* 2. Serif Heading */}
            <motion.h2
              variants={getItemVariants(0.2)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.3 }}
              className="font-serif text-2xl sm:text-3xl md:text-4xl text-cream-50 font-normal tracking-wide uppercase leading-tight"
            >
              GET ON THE LIST
            </motion.h2>

            {/* 3. Subtext */}
            <motion.p
              variants={getItemVariants(0.3)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.3 }}
              className="text-xs sm:text-sm text-cream-200/85 font-light mt-3 leading-relaxed"
            >
              Receive invitations to private showroom previews, festive trunk shows &amp; 5% off your first heirloom order.
            </motion.p>

            {/* 4. Inline Email Input + Solid Gold Button */}
            <motion.div
              variants={getItemVariants(0.4)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.3 }}
              className="mt-7 max-w-md mx-auto"
            >
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row gap-2 sm:gap-0 p-1 bg-white/10 backdrop-blur-xs rounded-full border border-gold/35 focus-within:border-gold focus-within:ring-2 focus-within:ring-[#C9A227]/60 focus-within:shadow-[0_0_20px_rgba(201,162,39,0.35)] transition-all duration-300"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  required
                  className="flex-1 bg-transparent px-5 py-2.5 sm:py-3 text-xs sm:text-sm text-cream-50 placeholder:text-cream-300/40 focus:placeholder:text-cream-300/20 focus:outline-none rounded-full transition-colors duration-300"
                />
                <button
                  type="submit"
                  disabled={isSubscribed}
                  className={`bg-gold text-maroon font-bold text-xs px-6 sm:px-7 py-2.5 sm:py-3 rounded-full uppercase tracking-widest transition-all duration-300 shadow-md ${
                    shouldReduceMotion
                      ? 'hover:bg-[#D4AF37]'
                      : 'hover:bg-[#D4AF37] hover:scale-105 hover:shadow-[0_0_20px_rgba(201,162,39,0.5)] active:scale-95'
                  } shrink-0 font-heading cursor-pointer relative overflow-hidden min-w-[125px]`}
                >
                  <AnimatePresence mode="wait">
                    {isSubscribed ? (
                      <motion.span
                        key="subscribed"
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="inline-flex items-center gap-1 text-[#4A0A14] font-bold"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        SUBSCRIBED
                      </motion.span>
                    ) : (
                      <motion.span
                        key="subscribe"
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.2 }}
                      >
                        SUBSCRIBE
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </form>
            </motion.div>

            {/* 5. Confidentiality Microcopy */}
            <motion.p
              variants={getItemVariants(0.5)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.3 }}
              className="text-[10px] text-cream-300/50 mt-4 tracking-wider uppercase font-body"
            >
              Strictly confidential. No spam, ever.
            </motion.p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Newsletter;

