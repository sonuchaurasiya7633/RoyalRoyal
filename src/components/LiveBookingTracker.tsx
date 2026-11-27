'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Appointment } from '@/types';
import { formatCurrencyINR } from '@/lib/utils';
import { 
  Clock, Calendar, MapPin, CheckCircle2, AlertCircle, 
  Phone, Sparkles, Navigation, Scissors, ShieldCheck, ChevronRight
} from 'lucide-react';

interface LiveBookingTrackerProps {
  appointment: Appointment;
  onRefresh?: () => void;
}

export default function LiveBookingTracker({ appointment, onRefresh }: LiveBookingTrackerProps) {
  const [timeLeftStr, setTimeLeftStr] = useState<string>('');
  const [isWithin15Min, setIsWithin15Min] = useState<boolean>(false);
  const [isStarted, setIsStarted] = useState<boolean>(false);

  useEffect(() => {
    const calculateCountdown = () => {
      if (!appointment.date || !appointment.timeSlot) return;

      // Extract hours and minutes
      const match = appointment.timeSlot.match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (!match) {
        setTimeLeftStr(appointment.timeSlot);
        return;
      }

      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const ampm = match[3].toUpperCase();
      if (ampm === 'PM' && hours < 12) hours += 12;
      if (ampm === 'AM' && hours === 12) hours = 0;

      const slotDate = new Date(appointment.date);
      slotDate.setHours(hours, minutes, 0, 0);

      const now = new Date();
      const diffMs = slotDate.getTime() - now.getTime();

      if (diffMs <= 0) {
        const pastMinutes = Math.abs(Math.floor(diffMs / (1000 * 60)));
        if (pastMinutes < 90) {
          setTimeLeftStr('Session In Chair / Ongoing');
          setIsWithin15Min(true);
          setIsStarted(true);
        } else {
          setTimeLeftStr('Slot Concluded');
        }
        return;
      }

      const diffSecs = Math.floor(diffMs / 1000);
      const diffMins = Math.floor(diffSecs / 60);
      const diffHours = Math.floor(diffMins / 60);
      const remMins = diffMins % 60;
      const remSecs = diffSecs % 60;

      if (diffMins <= 15) {
        setIsWithin15Min(true);
      } else {
        setIsWithin15Min(false);
      }

      if (diffHours > 24) {
        const days = Math.floor(diffHours / 24);
        setTimeLeftStr(`${days} day${days > 1 ? 's' : ''} away`);
      } else if (diffHours > 0) {
        setTimeLeftStr(`${diffHours}h ${remMins}m ${remSecs}s`);
      } else {
        setTimeLeftStr(`${remMins}m ${remSecs}s`);
      }
    };

    calculateCountdown();
    const timer = setInterval(calculateCountdown, 1000);
    return () => clearInterval(timer);
  }, [appointment.date, appointment.timeSlot]);

  // Determine active steps
  const isPending = appointment.status === 'PENDING';
  const isConfirmed = appointment.status === 'CONFIRMED' || appointment.status === 'COMPLETED';
  const isCompleted = appointment.status === 'COMPLETED';
  const isCancelled = appointment.status === 'CANCELLED' || appointment.status === 'REJECTED';

  const steps = [
    {
      id: 1,
      title: 'Slot Reserved',
      desc: appointment.paymentMethod === 'TOKEN_ADVANCE' ? 'Token Advance Paid' : 'Confirmed Online',
      done: true,
      active: isPending,
    },
    {
      id: 2,
      title: 'Stylist & Chair Locked',
      desc: isConfirmed ? 'Confirmed by Salon Desk' : 'Reviewing Queue',
      done: isConfirmed,
      active: isConfirmed && !isWithin15Min && !isStarted,
    },
    {
      id: 3,
      title: '15-Min Suite Prep',
      desc: isWithin15Min ? 'Lounge Open - Welcome Drinks Ready' : 'Opens 15m Prior',
      done: isStarted || isCompleted,
      active: isWithin15Min && !isStarted,
    },
    {
      id: 4,
      title: 'Artisan Styling',
      desc: isStarted ? 'Treatment in Session' : 'Scheduled',
      done: isCompleted,
      active: isStarted && !isCompleted,
    },
    {
      id: 5,
      title: 'Completed',
      desc: isCompleted ? 'Service Concluded' : 'Final Step',
      done: isCompleted,
      active: isCompleted,
    },
  ];

  if (isCancelled) {
    return (
      <div className="bg-rose-950/20 border border-rose-500/30 rounded-3xl p-6 text-rose-300 space-y-2">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-400" />
          <h3 className="font-bold text-sm">Booking #{appointment.appointmentNumber} was {appointment.status}</h3>
        </div>
        <p className="text-xs text-rose-200/80">Please book a new suite when convenient or contact our concierge.</p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#120716] via-[#1a0a1f] to-[#0b050f] border border-[#C2185B]/50 p-6 sm:p-7 shadow-2xl space-y-6">
      
      {/* Decorative Glow */}
      <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#C2185B]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-[#00D2FF]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Banner: Status + Live Countdown Clock */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D2FF] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#00D2FF]"></span>
            </span>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#00D2FF]">
              Live Suite Tracking
            </span>
            {appointment.extendedMinutes ? (
              <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-bold text-[10px] border border-sky-400/30">
                +{appointment.extendedMinutes}m Extended
              </span>
            ) : null}
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-black text-white mt-1">
            {appointment.salonName}
          </h3>
          <p className="text-xs text-gray-300 mt-0.5">
            Ref: <strong className="font-mono text-[#E0F2FE]">{appointment.appointmentNumber}</strong> · {appointment.services.map(s => s.name).join(' + ')}
          </p>
        </div>

        {/* Live Countdown Pill */}
        <div className="px-4 py-3 rounded-2xl bg-[#09030c]/80 border border-[#C2185B]/40 shadow-inner flex items-center gap-3 self-start sm:self-auto">
          <Clock className={`w-5 h-5 ${isWithin15Min ? 'text-[#00D2FF] animate-pulse' : 'text-[#C2185B]'}`} />
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold block">
              {isStarted ? 'Live Status' : isWithin15Min ? '⚡ Service Commencing Soon' : 'Countdown to Chair'}
            </span>
            <span className="text-sm font-extrabold text-white font-mono tracking-wider">
              {timeLeftStr || `${appointment.date} · ${appointment.timeSlot}`}
            </span>
          </div>
        </div>
      </div>

      {/* 5-Step Visual Timeline */}
      <div className="relative z-10 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 sm:gap-2">
          {steps.map((st, idx) => {
            const isCurrent = st.active;
            const isPast = st.done;
            return (
              <div 
                key={st.id} 
                className={`relative p-3 rounded-2xl border transition-all ${
                  isCurrent 
                    ? 'border-[#00D2FF] bg-[#00D2FF]/10 shadow-lg shadow-[#00D2FF]/20 ring-1 ring-[#00D2FF]/50' 
                    : isPast
                    ? 'border-[#C2185B]/60 bg-[#C2185B]/10'
                    : 'border-white/5 bg-black/30 opacity-50'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold ${
                    isPast 
                      ? 'bg-[#C2185B] text-white' 
                      : isCurrent
                      ? 'bg-[#00D2FF] text-black animate-pulse'
                      : 'bg-white/10 text-gray-400'
                  }`}>
                    {isPast ? '✓' : st.id}
                  </div>
                  <span className={`text-xs font-bold ${isCurrent ? 'text-[#00D2FF]' : 'text-white'}`}>
                    {st.title}
                  </span>
                </div>
                <p className="text-[10px] text-gray-300 leading-tight">
                  {st.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Financial & Salon Location Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs relative z-10">
        
        {/* Timing Card */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center gap-3">
          <Calendar className="w-4 h-4 text-[#C2185B] shrink-0" />
          <div className="overflow-hidden">
            <span className="text-gray-400 block text-[10px] uppercase font-bold">Scheduled Slot</span>
            <span className="font-bold text-white truncate block">{appointment.date} at {appointment.timeSlot}</span>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-gray-400 block text-[10px] uppercase font-bold">
              {appointment.paymentMethod === 'TOKEN_ADVANCE' ? 'Token Advance Paid' : 'Full Online (Razorpay)'}
            </span>
            <span className="font-bold text-[#00D2FF] font-mono">
              {formatCurrencyINR(appointment.paymentMethod === 'TOKEN_ADVANCE' ? appointment.tokenAmount || 200 : appointment.totalAmount)} Paid
            </span>
          </div>
          {appointment.paymentMethod === 'TOKEN_ADVANCE' && (
            <div className="text-right">
              <span className="text-amber-400 block text-[10px] uppercase font-bold">Desk Balance</span>
              <span className="font-bold text-amber-400 font-mono">
                {formatCurrencyINR(appointment.balanceDue ?? Math.max(0, appointment.totalAmount - (appointment.tokenAmount || 200)))}
              </span>
            </div>
          )}
        </div>

        {/* Concierge Contact & Directions */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-2">
          <div className="overflow-hidden">
            <span className="text-gray-400 block text-[10px] uppercase font-bold">Studio Suite</span>
            <span className="font-medium text-gray-300 truncate block text-[11px]">{appointment.salonAddress || 'Royal Suite Lounge'}</span>
          </div>
          <a
            href={`tel:${appointment.salonPhone || '+919876543210'}`}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white font-bold text-[10px] uppercase tracking-wider shrink-0 hover:opacity-90 transition-opacity flex items-center gap-1"
          >
            <Phone className="w-3 h-3" />
            <span>Call Desk</span>
          </a>
        </div>

      </div>

    </div>
  );
}
