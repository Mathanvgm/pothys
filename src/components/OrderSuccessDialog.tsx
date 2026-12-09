'use client';
import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Truck, ArrowRight, ShoppingBag } from 'lucide-react';

export interface OrderSuccessDetails {
  orderId: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  paymentMethod: string;
  shippingAddress: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
}

interface OrderSuccessDialogProps {
  isOpen: boolean;
  order: OrderSuccessDetails | null;
  onClose: () => void;
  formatPrice: (amount: number | string) => string;
}

export const OrderSuccessDialog: React.FC<OrderSuccessDialogProps> = ({
  isOpen,
  order,
  onClose,
  formatPrice,
}) => {
  const dismissTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Esc key listener & auto-dismiss (6 seconds, paused on hover)
  useEffect(() => {
    if (!isOpen || !order) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    const startTimer = () => {
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = setTimeout(() => {
        onClose();
      }, 7000);
    };

    startTimer();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    };
  }, [isOpen, order, onClose]);

  const handleMouseEnter = () => {
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
  };

  const handleMouseLeave = () => {
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    dismissTimerRef.current = setTimeout(() => {
      onClose();
    }, 4000);
  };

  if (!isOpen || !order) return null;

  const isCOD =
    order.paymentMethod.toLowerCase().includes('cod') ||
    order.paymentMethod.toLowerCase().includes('cash');

  return (
    <AnimatePresence>
      <div
        role="alertdialog"
        aria-live="polite"
        aria-modal="true"
        aria-labelledby="order-success-title"
        className="fixed inset-0 z-[10000000] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 16 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="relative w-full max-w-[540px] bg-[#FAF8F5] rounded-[24px] border border-[#DFBD4F]/50 shadow-2xl p-6 sm:p-8 text-center text-[#242220] font-sans z-10"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#5C0A19]/5 hover:bg-[#5C0A19]/10 text-[#5C0A19] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Animated Green Circle Checkmark */}
          <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-500 text-emerald-600 flex items-center justify-center mx-auto shadow-md mb-4">
            <CheckCircle2 className="w-8 h-8 animate-in zoom-in-75 duration-300" />
          </div>

          {/* Header */}
          <span className="text-[10px] font-heading font-semibold uppercase tracking-[0.25em] text-[#B89746] block">
            SANCTUM ORDER VERIFIED
          </span>
          <h2
            id="order-success-title"
            className="font-heading text-2xl sm:text-3xl text-[#5C0A19] font-normal mt-1 leading-snug"
          >
            Order Placed Successfully!
          </h2>

          <p className="text-xs sm:text-sm text-[#59524B] mt-2 leading-relaxed">
            Thank you, <strong className="text-[#242220]">{order.customerName}</strong>. Your handloom order{' '}
            <strong className="text-[#5C0A19] font-mono font-bold">#{order.orderId}</strong> has been confirmed. A confirmation will be sent to{' '}
            <span className="text-[#242220] font-medium">{order.customerEmail}</span>.
          </p>

          {/* Details Card */}
          <div className="mt-5 p-4 rounded-2xl bg-white border border-[#E7DDCA] text-left space-y-2.5 text-xs shadow-2xs">
            <div className="flex justify-between items-center pb-2 border-b border-[#F0EAE1]">
              <span className="text-[#8C8479] uppercase font-bold text-[10px]">Order ID:</span>
              <span className="font-mono font-bold text-[#5C0A19] text-sm sm:text-base">
                {order.orderId}
              </span>
            </div>

            <div className="flex justify-between items-center text-[#59524B]">
              <span className="text-[#8C8479]">Amount:</span>
              <span className="font-extrabold text-[#5C0A19] text-base">
                {formatPrice(order.totalAmount)}
              </span>
            </div>

            <div className="flex justify-between items-center text-[#59524B]">
              <span className="text-[#8C8479]">Payment:</span>
              <span className="font-medium text-[#242220]">
                {order.paymentMethod} {isCOD ? '• Pay on delivery' : '• Confirmed'}
              </span>
            </div>

            <div className="flex justify-between items-center text-[#59524B]">
              <span className="text-[#8C8479]">Delivery:</span>
              <span className="font-medium text-emerald-800 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#B89746]" />
                Dispatching from Kanchipuram within 3–5 days
              </span>
            </div>

            <div className="pt-2 border-t border-[#F0EAE1] text-[11px] text-[#8C8479] flex justify-between items-center">
              <span>Destination:</span>
              <span className="truncate max-w-[220px] font-medium text-[#242220]">
                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/account?tab=orders"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#5C0A19] hover:bg-[#4A0A14] text-white font-heading text-xs uppercase font-bold tracking-wider transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              <span>View My Orders</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#DFBD4F]" />
            </Link>

            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#D5CEC4] hover:border-[#B89746] text-[#242220] hover:bg-white font-heading text-xs uppercase font-bold tracking-wider transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

