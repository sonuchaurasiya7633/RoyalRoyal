'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { formatCurrencyINR } from '@/lib/utils';
import { BookingStatus } from '@/types';
import LiveBookingTracker from '@/components/LiveBookingTracker';
import {
  Calendar, Clock, MapPin, Phone, CreditCard, AlertCircle,
  CheckCircle2, XCircle, RotateCcw, MessageSquare, ChevronRight,
  ShieldAlert, Sparkles, Search, RefreshCw
} from 'lucide-react';

export default function AppointmentsPage() {
  const { appointments, currentUser, cancelAppointment, refreshBookings } = useApp();
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [lastRef, setLastRef] = useState<string | null>(null);
  const [manualQuery, setManualQuery] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    refreshBookings?.();
    if (typeof window !== 'undefined') {
      const ref = localStorage.getItem('rr_customer_last_booking_ref');
      if (ref) setLastRef(ref);
    }
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshBookings?.();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Robust matching: by userId, email, phone, stored last booking ref, or manual search
  const userAppointments = appointments.filter(a => {
    if (manualQuery.trim()) {
      const q = manualQuery.trim().toLowerCase();
      return (
        a.appointmentNumber?.toLowerCase().includes(q) ||
        a.id?.toLowerCase().includes(q) ||
        (a.customerPhone && a.customerPhone.includes(q)) ||
        (a.customerEmail && a.customerEmail.toLowerCase().includes(q))
      );
    }

    if (currentUser) {
      if (a.userId === currentUser.id) return true;
      if (currentUser.email && a.customerEmail && a.customerEmail.toLowerCase() === currentUser.email.toLowerCase()) return true;
      if (currentUser.phone && a.customerPhone) {
        const cleanA = a.customerPhone.replace(/\D/g, '').slice(-10);
        const cleanUser = currentUser.phone.replace(/\D/g, '').slice(-10);
        if (cleanA && cleanUser && cleanA === cleanUser) return true;
      }
    }

    if (lastRef && (a.appointmentNumber === lastRef || a.id === lastRef)) return true;

    return false;
  });

  const filtered = filterStatus === 'ALL'
    ? userAppointments
    : userAppointments.filter(a => a.status === filterStatus);

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'CONFIRMED':
        return <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 light:bg-emerald-100 border border-emerald-500/60 text-emerald-300 light:text-emerald-800 text-xs font-semibold">Confirmed</span>;
      case 'PENDING':
        return <span className="px-2.5 py-1 rounded-full bg-[#C2185B]/20 light:bg-pink-100 border border-[#C2185B]/60 text-[#E0F2FE] light:text-[#C2185B] text-xs font-semibold">Pending Approval</span>;
      case 'COMPLETED':
        return <span className="px-2.5 py-1 rounded-full bg-blue-950/80 light:bg-blue-100 border border-blue-500/60 text-blue-300 light:text-blue-800 text-xs font-semibold">Completed</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 rounded-full bg-rose-950/80 light:bg-rose-100 border border-rose-500/60 text-rose-300 light:text-rose-800 text-xs font-semibold">Cancelled</span>;
      case 'REJECTED':
        return <span className="px-2.5 py-1 rounded-full bg-red-950/80 light:bg-red-100 border border-red-500/60 text-red-300 light:text-red-800 text-xs font-semibold">Rejected</span>;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[#E0F2FE] light:text-[#C2185B] text-xs font-bold uppercase tracking-wider">Client Portfolio</span>
          <h1 className="text-3xl font-serif font-bold text-white light:text-slate-900 mt-1">My Royal Appointments</h1>
          <p className="text-xs text-gray-400 light:text-slate-600 mt-1">
            Track status, review booking breakdowns, verify payment references, or initiate slot cancellations.
          </p>
        </div>

        <Link
          href="/salons"
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] border border-[#E0F2FE]/30 text-white font-extrabold text-xs uppercase tracking-wider self-start sm:self-auto hover:opacity-90 shadow-md shadow-[#C2185B]/30"
        >
          Book New Suite
        </Link>
      </div>

      {/* Search & Lookup by Booking Ref / Phone */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#180B1B]/80 light:bg-pink-50/50 p-4 rounded-2xl border border-[#2C0F27] light:border-pink-200">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-[#C2185B] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Find by Booking ID (e.g. RR-2026-XXXX) or Phone..."
            value={manualQuery}
            onChange={(e) => setManualQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#0E0610] light:bg-white border border-[#2C0F27] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B]"
          />
        </div>

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="px-4 py-2 rounded-xl bg-[#2C0F27]/60 hover:bg-[#2C0F27] border border-[#C2185B]/40 text-xs text-white font-medium flex items-center gap-2 transition-all self-end sm:self-auto disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#E0F2FE] ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Syncing...' : 'Refresh Appointments'}</span>
        </button>
      </div>

      {/* Live Suite Tracking Card */}
      {(userAppointments.find(a => a.status === 'CONFIRMED' || a.status === 'PENDING') || userAppointments[0]) && (
        <LiveBookingTracker
          appointment={userAppointments.find(a => a.status === 'CONFIRMED' || a.status === 'PENDING') || userAppointments[0]}
        />
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#2C0F27] light:border-pink-100 pb-4 text-xs font-medium">
        {['ALL', 'CONFIRMED', 'PENDING', 'COMPLETED', 'CANCELLED'].map(tab => (
          <button
            key={tab}
            onClick={() => setFilterStatus(tab)}
            className={`px-4 py-2 rounded-xl transition-all ${
              filterStatus === tab
                ? 'bg-[#180B1B] light:bg-pink-50 border border-[#C2185B] text-[#E0F2FE] light:text-[#C2185B] font-bold shadow-md'
                : 'text-gray-400 light:text-slate-600 hover:text-white light:hover:text-black bg-transparent border border-transparent'
            }`}
          >
            {tab.charAt(0) + tab.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Appointments Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card border border-[#2C0F27] light:border-pink-200 rounded-3xl p-16 text-center space-y-4">
          <Calendar className="w-12 h-12 text-[#C2185B] mx-auto" />
          <h3 className="text-lg font-serif font-bold text-white light:text-slate-900">No Appointments found</h3>
          <p className="text-xs text-gray-400 light:text-slate-500 max-w-sm mx-auto">
            You currently have no scheduled appointments matching "{filterStatus}". Discover available suites at our luxury studios.
          </p>
          <Link
            href="/salons"
            className="inline-block px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white font-bold text-xs tracking-wider uppercase transition-all shadow-md"
          >
            Explore Salons
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map(apt => (
            <div
              key={apt.id}
              className="glass-card border border-[#2C0F27] light:border-pink-200 hover:border-[#E0F2FE]/40 rounded-3xl p-6 sm:p-7 space-y-6 transition-all shadow-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2C0F27] light:border-pink-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-[#E0F2FE] light:text-[#C2185B] font-mono">
                      {apt.appointmentNumber}
                    </span>
                    {getStatusBadge(apt.status)}
                  </div>
                  <h3 className="text-lg font-serif font-bold text-white light:text-slate-900">
                    {apt.salonName}
                  </h3>
                </div>

                <div className="text-right sm:text-right">
                  <div className="text-xl font-bold text-[#C2185B]">
                    {formatCurrencyINR(apt.totalAmount)}
                  </div>
                  <div className="text-[11px] text-gray-400 light:text-slate-500 flex items-center justify-end gap-1">
                    <CreditCard className="w-3 h-3 text-[#E0F2FE] light:text-[#C2185B]" />
                    <span>
                      {apt.paymentMethod === 'TOKEN_ADVANCE' 
                        ? `Token Paid (₹${apt.tokenAmount || 200}) · Desk Due ₹${apt.balanceDue ?? Math.max(0, apt.totalAmount - (apt.tokenAmount || 200))}`
                        : apt.paymentMethod === 'ONLINE_RAZORPAY' 
                        ? 'Full Online (Razorpay)' 
                        : 'Pay At Salon Desk'} 
                      {' • '}{apt.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* Details & Services Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                
                {/* Schedule Info */}
                <div className="space-y-2 bg-[#180B1B] light:bg-slate-50 p-4 rounded-2xl border border-[#2C0F27] light:border-slate-200">
                  <span className="text-gray-400 light:text-slate-400 font-medium block uppercase text-[10px] tracking-wider">Schedule</span>
                  <div className="flex items-center gap-2 text-white light:text-slate-800 font-semibold">
                    <Calendar className="w-4 h-4 text-[#C2185B]" />
                    <span>{apt.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#E0F2FE] light:text-[#C2185B] font-semibold">
                    <Clock className="w-4 h-4 text-[#E0F2FE] light:text-[#C2185B]" />
                    <span>{apt.timeSlot}</span>
                  </div>
                  <div className="flex items-start gap-2 text-gray-400 light:text-slate-500 pt-1">
                    <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{apt.salonAddress}</span>
                  </div>
                </div>

                {/* Reserved Services */}
                <div className="space-y-2 bg-[#180B1B] light:bg-slate-50 p-4 rounded-2xl border border-[#2C0F27] light:border-slate-200 md:col-span-2">
                  <span className="text-gray-400 light:text-slate-400 font-medium block uppercase text-[10px] tracking-wider">Booked Services ({apt.services.length})</span>
                  <div className="space-y-1.5 divide-y divide-[#2C0F27] light:divide-slate-200">
                    {apt.services.map((srv, idx) => (
                      <div key={idx} className="flex items-center justify-between pt-1 text-gray-300 light:text-slate-700">
                        <div>
                          <span className="font-medium text-white light:text-slate-900">{srv.name}</span>
                          <span className="text-[11px] text-gray-500 ml-2">({srv.durationMinutes} mins)</span>
                        </div>
                        <span className="text-[#C2185B] font-semibold">{formatCurrencyINR(srv.price)}</span>
                      </div>
                    ))}
                  </div>

                  {apt.specialNotes && (
                    <div className="pt-2 text-[11px] text-gray-400 light:text-slate-500 border-t border-[#2C0F27] light:border-slate-200">
                      <span className="font-semibold text-gray-300 light:text-slate-800">Stylist Note:</span> {apt.specialNotes}
                    </div>
                  )}
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  {apt.razorpayPaymentId && (
                    <span className="font-mono text-[11px] bg-[#180B1B] light:bg-slate-100 px-2.5 py-1 rounded-lg border border-[#2C0F27] light:border-slate-300">
                      Txn: {apt.razorpayPaymentId}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href={`/complaints?appointmentNumber=${apt.appointmentNumber}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#180B1B] light:bg-slate-100 border border-[#2C0F27] light:border-slate-300 hover:border-[#E0F2FE] text-gray-300 light:text-slate-700 text-xs transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
                    <span>Report Issue</span>
                  </Link>

                  {(apt.status === 'CONFIRMED' || apt.status === 'PENDING') && (
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you wish to cancel this appointment?')) {
                          cancelAppointment(apt.id);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-950/60 light:bg-rose-100 border border-rose-600/40 text-rose-300 light:text-rose-800 text-xs font-semibold hover:bg-rose-900/60 transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5 text-rose-400 light:text-rose-700" />
                      <span>Cancel Appointment</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
