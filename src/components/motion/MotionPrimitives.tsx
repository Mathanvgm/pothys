'use client';

import React from 'react';
import { m } from 'framer-motion';

const SILK_EASE = [0.16, 1, 0.3, 1] as const;

export function RevealMask({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <m.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.28, delay, ease: SILK_EASE }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerGrid({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <m.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.02,
          },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <m.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.24, ease: SILK_EASE },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function FloatCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <m.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
      <RevealMask>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A1C24] mb-2">
          {eyebrow}
        </p>
        <h2 className="text-3xl md:text-4xl font-serif tracking-tight text-[#151413]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-[#66625C] mt-2 max-w-xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </RevealMask>
      {action && <RevealMask delay={0.1}>{action}</RevealMask>}
    </div>
  );
}
