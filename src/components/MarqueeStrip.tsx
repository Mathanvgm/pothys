'use client';
import React from 'react';

interface MarqueeStripProps {
  items: string[];
  direction?: 'left' | 'right';
  speed?: number;
  className?: string;
  itemClassName?: string;
  separator?: string;
  bgClassName?: string;
}

export const MarqueeStrip: React.FC<MarqueeStripProps> = ({
  items,
  direction = 'left',
  speed = 35,
  className = '',
  itemClassName = '',
  separator = '·',
  bgClassName = 'bg-[#2B050C]',
}) => {
  const doubled = [...items, ...items];
  return (
    <div className={`marquee-track overflow-hidden py-3 ${bgClassName} ${className}`}>
      <div
        className={`flex gap-6 whitespace-nowrap ${direction === 'left' ? 'marquee-left' : 'marquee-right'}`}
        style={{ '--duration': `${speed}s` } as React.CSSProperties}
      >
        {doubled.map((item, i) => (
          <React.Fragment key={i}>
            <span className={`font-sans text-[12px] sm:text-[13px] tracking-wide font-medium ${itemClassName}`}>
              {item}
            </span>
            <span className={`text-[#B89746] text-xs ${itemClassName}`}>{separator}</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
