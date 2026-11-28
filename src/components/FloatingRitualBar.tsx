'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRitualCart } from '@/context/RitualCartContext';
import { formatCurrencyINR } from '@/lib/utils';
import { Sparkles, ArrowRight, ShoppingBag, Clock } from 'lucide-react';

export default function FloatingRitualBar() {
  const { itemCount, totalPrice, totalMinutes, openDrawer, proceedToBooking, isDrawerOpen } = useRitualCart();

  // Hide if no items or if full drawer is already open
  if (itemCount === 0 || isDrawerOpen) return null;

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ y: 80, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 80, opacity: 0, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        aria-label="Ritual Cart Summary"
        className="fixed bottom-4 sm:bottom-6 inset-x-3 sm:inset-x-auto sm:right-6 md:right-8 z-40 sm:max-w-md w-auto"
      >
        <div className="biz-glass-panel p-3.5 sm:p-4 rounded-3xl border border-[#C2185B]/50 shadow-[0_10px_35px_rgba(194,24,91,0.35)] flex items-center justify-between gap-3 sm:gap-4 bg-[#0F0512]/95 light:bg-white/95 backdrop-blur-xl">
          {/* Left summary click opens drawer */}
          <button
            onClick={openDrawer}
            className="flex items-center gap-3 text-left hover:opacity-90 transition-opacity"
            title="Open Ritual Cart Details"
          >
            <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-[#E91E63] via-[#C2185B] to-[#880E4F] p-2.5 flex items-center justify-center text-white shadow-md shadow-[#C2185B]/40 shrink-0">
              <ShoppingBag className="w-5 h-5 text-[#E0F2FE]" />
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#E0F2FE] text-[#C2185B] font-black text-[10px] flex items-center justify-center shadow-md">
                {itemCount}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#E0F2FE] light:text-[#C2185B] uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                <span>Custom Ritual ({itemCount})</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif font-black text-lg text-white light:text-slate-900">
                  {formatCurrencyINR(totalPrice)}
                </span>
                <span className="text-[10px] text-gray-400 light:text-slate-500 flex items-center gap-0.5">
                  <Clock className="w-2.5 h-2.5" />
                  {totalMinutes}m
                </span>
              </div>
            </div>
          </button>

          {/* Right action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={openDrawer}
              className="hidden xs:inline-flex px-3 py-2 rounded-xl bg-white/5 light:bg-black/5 hover:bg-white/10 text-gray-300 light:text-slate-700 text-[11px] font-bold transition-colors"
            >
              View Cart
            </button>

            <button
              onClick={proceedToBooking}
              className="px-4 sm:px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#E91E63] to-[#C2185B] hover:brightness-110 text-white font-extrabold text-xs uppercase tracking-wider shadow-md shadow-[#C2185B]/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span>Book Chair</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
