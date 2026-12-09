'use client';
import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Mail, ArrowRight } from 'lucide-react';

export const VIPNewsletterSignup: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <section className="py-14 bg-[#F5EFE3] border-t border-[#E5E0D8]/80">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <div className="w-12 h-12 rounded-full bg-[#FAF7F0] border border-gold/40 flex items-center justify-center text-gold mx-auto mb-5 shadow-xs">
            <Mail className="w-6 h-6 stroke-[1.75]" />
          </div>

          <p className="font-body text-[11px] uppercase tracking-[0.25em] text-[#C9A227] font-semibold mb-2">
            PRIVILEGE CIRCLE
          </p>
          <h2 className="font-display italic text-2xl sm:text-3xl text-[#1A1A1A] mb-3">
            Reserve Access to Secret Festive Drops
          </h2>
          <p className="font-body text-sm text-[#6B655C] leading-relaxed max-w-lg mx-auto mb-7">
            Join our Privilege Circle for first access to flash sales, exclusive coupon codes,
            private bridal previews, and limited-edition festive collections — before they go public.
          </p>

          {submitted ? (
            <div className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#1F3D2B] text-cream-100 rounded-full font-heading text-xs font-bold tracking-[0.15em] uppercase">
              ✓ &nbsp; You're on the list!
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row items-center gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Your email address"
                className="flex-1 w-full bg-white border border-[#D5CEC4] rounded-full px-5 py-3 font-body text-sm text-[#1A1A1A] placeholder:text-gray-400 placeholder:italic focus:outline-none focus:border-[#4A0A14] focus:ring-1 focus:ring-[#4A0A14] transition-all shadow-xs"
              />
              <button
                type="submit"
                className="shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-[#4A0A14] hover:bg-[#5C0F1C] text-cream-100 font-heading text-xs font-bold tracking-[0.18em] uppercase rounded-full shadow-md hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
              >
                JOIN
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          <p className="font-body text-[11px] text-[#9A9189] mt-4">
            No spam. Unsubscribe at any time. Your privacy is sacred to us.
          </p>
        </motion.div>
      </div>
    </section>
  );
};
