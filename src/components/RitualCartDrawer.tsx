'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRitualCart } from '@/context/RitualCartContext';
import { formatCurrencyINR } from '@/lib/utils';
import { 
  Sparkles, X, Clock, Trash2, ArrowRight, ShieldCheck, 
  Calendar, Scissors, Plus, CheckCircle2 
} from 'lucide-react';
import Image from 'next/image';

export default function RitualCartDrawer() {
  const { 
    items, 
    removeItem, 
    clearCart, 
    totalPrice, 
    totalMinutes, 
    itemCount, 
    isDrawerOpen, 
    closeDrawer, 
    proceedToBooking 
  } = useRitualCart();

  const tokenDeposit = Math.round(totalPrice * 0.5);
  const balanceAtSalon = totalPrice - tokenDeposit;

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 transition-opacity"
          />

          {/* Slide-out Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed top-0 right-0 bottom-0 w-full sm:max-w-md bg-[#0F0512] light:bg-white border-l border-[#2C0F27] light:border-pink-200 z-50 flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-[#2C0F27] light:border-pink-100 flex items-center justify-between bg-[#180B1B]/60 light:bg-pink-50/50 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#E91E63] to-[#C2185B] p-2 flex items-center justify-center text-white shadow-lg shadow-[#C2185B]/30">
                  <Sparkles className="w-5 h-5 text-[#E0F2FE]" />
                </div>
                <div>
                  <h2 className="font-serif font-black text-lg text-white light:text-slate-900 flex items-center gap-2">
                    <span>Your Ritual Cart</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#C2185B]/30 light:bg-pink-100 text-[#E0F2FE] light:text-[#C2185B] text-[10px] font-bold border border-[#C2185B]/40">
                      {itemCount} {itemCount === 1 ? 'service' : 'services'}
                    </span>
                  </h2>
                  <p className="text-[11px] text-gray-400 light:text-slate-500">
                    Bespoke consecutive grooming session
                  </p>
                </div>
              </div>

              <button
                onClick={closeDrawer}
                className="p-2 rounded-full hover:bg-white/10 light:hover:bg-black/5 text-gray-400 light:text-slate-600 hover:text-white transition-colors"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {itemCount === 0 ? (
                <div className="text-center py-20 space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-3xl bg-neutral-900 light:bg-slate-100 border border-neutral-800 light:border-slate-300 flex items-center justify-center text-neutral-500">
                    <Scissors className="w-8 h-8 opacity-40" />
                  </div>
                  <h3 className="font-serif font-bold text-white light:text-slate-900 text-base">
                    Your Ritual is Empty
                  </h3>
                  <p className="text-xs text-gray-400 light:text-slate-500 max-w-xs mx-auto leading-relaxed">
                    Select treatments from our services menu to construct your personalized grooming ritual.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="p-4 rounded-2xl bg-[#180B1B]/90 light:bg-slate-50 border border-[#2C0F27] light:border-slate-200 flex items-center justify-between gap-3 shadow-md group hover:border-[#C2185B]/50 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 flex-1 min-w-0">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-13 h-13 w-12 h-12 rounded-xl object-cover shrink-0 border border-[#2C0F27] light:border-slate-300"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-[#2A0E28] light:bg-pink-100 flex items-center justify-center text-[#C2185B] shrink-0">
                            <Scissors className="w-5 h-5" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono font-bold text-[#E0F2FE] light:text-[#C2185B] uppercase">
                              Step 0{idx + 1}
                            </span>
                            {item.category && (
                              <span className="text-[9px] text-gray-400 light:text-slate-500 uppercase">
                                • {item.category}
                              </span>
                            )}
                          </div>
                          <h4 className="font-serif font-bold text-sm text-white light:text-slate-900 truncate">
                            {item.title}
                          </h4>
                          <div className="flex items-center gap-2 text-[11px] text-gray-400 light:text-slate-500 mt-0.5">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#E0F2FE]" />
                              {item.durationMinutes} mins
                            </span>
                            <span>•</span>
                            <span className="font-bold text-[#C2185B]">
                              {formatCurrencyINR(item.price)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 rounded-xl hover:bg-rose-500/10 text-gray-400 hover:text-rose-400 transition-colors shrink-0"
                        title="Remove service"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={clearCart}
                      className="text-[11px] text-gray-400 light:text-slate-500 hover:text-rose-400 font-semibold transition-colors"
                    >
                      Clear all services
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer & Checkout Action */}
            {itemCount > 0 && (
              <div className="p-6 border-t border-[#2C0F27] light:border-pink-100 bg-[#140817]/90 light:bg-slate-50 space-y-4">
                {/* Time & Price Summary */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-gray-300 light:text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#E0F2FE] light:text-[#C2185B]" />
                      Total Estimated Duration
                    </span>
                    <span className="font-bold text-white light:text-slate-900">{totalMinutes} mins</span>
                  </div>

                  <div className="flex items-center justify-between text-gray-300 light:text-slate-600">
                    <span>Total Service Value</span>
                    <span className="font-bold text-white light:text-slate-900">{formatCurrencyINR(totalPrice)}</span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-gray-400 light:text-slate-500 pt-1 border-t border-[#2C0F27] light:border-pink-100">
                    <span>Token Advance (50% to reserve)</span>
                    <span className="font-semibold text-emerald-400">{formatCurrencyINR(tokenDeposit)}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2 text-base font-bold text-white light:text-slate-900">
                    <span className="font-serif">Total Due:</span>
                    <span className="font-serif font-black text-2xl text-[#E0F2FE] light:text-[#C2185B]">
                      {formatCurrencyINR(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Primary Proceed CTA */}
                <button
                  onClick={proceedToBooking}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] hover:brightness-110 text-white font-extrabold text-xs uppercase tracking-[0.16em] shadow-xl shadow-[#C2185B]/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4 stroke-[2.5]" />
                  <span>Proceed to Book Chair</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center gap-2 text-[10px] text-gray-400 light:text-slate-500 text-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Zero double-booking guarantee • 100% private luxury suite</span>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
