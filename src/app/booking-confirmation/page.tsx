'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { 
  CheckCircle2, Calendar, Clock, MapPin, Phone, 
  Download, ArrowRight, User, Scissors, ShieldCheck, 
  RefreshCw, AlertCircle
} from 'lucide-react';
import { formatCurrencyINR } from '@/lib/utils';

function BookingConfirmationContent() {
  const searchParams = useSearchParams();
  const ref = searchParams.get('ref') || searchParams.get('id');

  const [booking, setBooking] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ref) {
      setIsLoading(false);
      setError('No booking reference provided in URL.');
      return;
    }

    const loadBooking = async () => {
      try {
        const res = await fetch(`/api/bookings/${ref}`);
        const data = await res.json();
        if (data.success && data.booking) {
          setBooking(data.booking);
        } else {
          // Check localStorage as fallback if offline
          const local = localStorage.getItem('rr_appointments');
          if (local) {
            try {
              const list = JSON.parse(local);
              const found = list.find((a: any) => a.appointmentNumber === ref || a.id === ref);
              if (found) {
                setBooking(found);
                setIsLoading(false);
                return;
              }
            } catch (e) {}
          }
          setError(data.error || 'Booking record could not be found.');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to connect to booking records.');
      } finally {
        setIsLoading(false);
      }
    };

    loadBooking();
  }, [ref]);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <RefreshCw className="w-8 h-8 text-[#C2185B] animate-spin" />
        <p className="text-gray-300 font-serif text-base">Retrieving Verified Booking Confirmation...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto space-y-5">
        <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-serif font-black text-white">Booking Not Found</h1>
        <p className="text-xs text-gray-400 leading-relaxed">
          {error || `We could not find an active reservation for reference "${ref}". Please check your booking code.`}
        </p>
        <div className="flex gap-3">
          <Link
            href="/#booking"
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white font-bold text-xs uppercase tracking-wider"
          >
            Book New Chair
          </Link>
          <Link
            href="/appointments"
            className="px-5 py-2.5 rounded-full bg-white/10 text-white font-bold text-xs uppercase tracking-wider"
          >
            My Bookings
          </Link>
        </div>
      </div>
    );
  }

  const bookingRef = booking.bookingReference || booking.bookingId || booking.appointmentNumber || ref;
  const isPaid = booking.paymentStatus === 'PAID';
  const isPayAfter = booking.paymentMethod === 'PAY_AT_SALON';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8 animate-in fade-in duration-300">
      
      {/* Celebratory Banner Card */}
      <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#160B1B] via-[#0E0713] to-[#050B14] border p-6 sm:p-8 shadow-2xl text-center space-y-4 ${
        booking.status === 'CONFIRMED'
          ? 'border-emerald-500/40'
          : booking.status === 'REJECTED'
          ? 'border-rose-500/40'
          : 'border-amber-500/40'
      }`}>
        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full p-0.5 shadow-xl animate-bounce ${
          booking.status === 'CONFIRMED'
            ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 shadow-emerald-500/20'
            : booking.status === 'REJECTED'
            ? 'bg-gradient-to-tr from-rose-500 to-red-600 shadow-rose-500/20'
            : 'bg-gradient-to-tr from-amber-500 to-yellow-400 shadow-amber-500/20'
        }`}>
          <div className="w-full h-full bg-[#050B14] rounded-full flex items-center justify-center">
            {booking.status === 'CONFIRMED' ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            ) : booking.status === 'REJECTED' ? (
              <AlertCircle className="w-8 h-8 text-rose-400" />
            ) : (
              <Clock className="w-8 h-8 text-amber-400" />
            )}
          </div>
        </div>

        <div className="space-y-1">
          <span className={`text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] ${
            booking.status === 'CONFIRMED' ? 'text-emerald-400' : booking.status === 'REJECTED' ? 'text-rose-400' : 'text-amber-400'
          }`}>
            {booking.status === 'CONFIRMED'
              ? '★ Appointment Confirmed'
              : booking.status === 'REJECTED'
              ? '★ Slot Unavailable'
              : '★ Booking Request Submitted — Awaiting Confirmation'}
          </span>
          <h1 className="text-2xl sm:text-4xl font-serif font-black text-white tracking-tight">
            {booking.status === 'CONFIRMED'
              ? 'Your Royal Ritual is Confirmed'
              : booking.status === 'REJECTED'
              ? 'Booking Request Declined'
              : 'Booking Request Submitted — Awaiting Confirmation'}
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 font-medium max-w-md mx-auto pt-1">
            {booking.status === 'CONFIRMED' ? (
              <>Thank you, <strong className="text-white">{booking.customerName}</strong>. Your private suite and craftsman have been confirmed.</>
            ) : booking.status === 'REJECTED' ? (
              <>Sorry, <strong className="text-white">{booking.customerName}</strong>. The salon is unable to accept this slot. Please select another time.</>
            ) : (
              <>Thank you, <strong className="text-white">{booking.customerName}</strong>. Your booking request has been submitted to the Salon Master Suite. An authorized concierge is reviewing availability and will confirm your slot shortly.</>
            )}
          </p>
        </div>

        {/* Unique Reference Tag */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-black/60 border border-white/15 backdrop-blur-md">
          <span className="text-xs text-gray-400 font-mono">Booking Ref:</span>
          <span className="text-sm sm:text-base font-mono font-black text-[#00D2FF] tracking-wider">
            {bookingRef}
          </span>
        </div>
      </div>

      {/* Booking Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Schedule & Artisan */}
        <div className="biz-glass-panel rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4 text-xs">
          <h2 className="font-serif font-bold text-sm text-white flex items-center gap-2 pb-2 border-b border-white/10">
            <Calendar className="w-4 h-4 text-pink-400" />
            <span>Appointment Schedule</span>
          </h2>
          <div className="space-y-2.5 text-gray-300">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Date:</span>
              <span className="font-bold text-white text-sm">
                {booking.date || booking.scheduledDate}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Time Slot:</span>
              <span className="font-bold text-emerald-400 text-sm">
                {booking.time || booking.timeSlot}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Reserved Craftsman:</span>
              <span className="font-semibold text-white">
                {booking.stylist || booking.assignedStaffName || 'Rohit Sharma (Master Stylist)'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Booking Status:</span>
              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider ${
                booking.status === 'CONFIRMED'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : booking.status === 'REJECTED' || booking.status === 'CANCELLED'
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
              }`}>
                {booking.status === 'PENDING' ? '⏳ Awaiting Salon Confirmation' : booking.status || 'PENDING'}
              </span>
            </div>
          </div>
        </div>

        {/* Payment & Investment */}
        <div className="biz-glass-panel rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4 text-xs">
          <h2 className="font-serif font-bold text-sm text-white flex items-center gap-2 pb-2 border-b border-white/10">
            <ShieldCheck className="w-4 h-4 text-[#00D2FF]" />
            <span>Investment & Settlement</span>
          </h2>
          <div className="space-y-2.5 text-gray-300">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Payment Option:</span>
              <span className="font-bold text-white">
                {isPayAfter ? 'Pay After Service (Desk)' : 'Pay Online (Razorpay 100%)'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Payment Status:</span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                isPaid ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {isPaid ? 'PAID IN FULL' : 'PAY AT SALON DESK'}
              </span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-white/10">
              <span className="text-gray-300 font-bold">Total Investment:</span>
              <span className="font-serif font-black text-xl text-[#E0F2FE]">
                {formatCurrencyINR(booking.totalAmount || booking.price || 750)}
              </span>
            </div>
            {isPayAfter && (
              <p className="text-[10px] text-amber-300 leading-relaxed bg-amber-500/10 p-2 rounded-xl border border-amber-500/20">
                • Please pay ₹{booking.totalAmount || booking.price || 750} in Cash or UPI QR at the salon reception desk after your treatment.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Services Breakdown */}
      <div className="biz-glass-panel rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3">
        <h2 className="font-serif font-bold text-sm text-white flex items-center gap-2 pb-2 border-b border-white/10">
          <Scissors className="w-4 h-4 text-amber-400" />
          <span>Selected Treatments & Rituals</span>
        </h2>
        <div className="divide-y divide-white/5">
          {Array.isArray(booking.services) && booking.services.length > 0 ? (
            booking.services.map((srv: any, idx: number) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-white">{srv.name}</p>
                  <p className="text-[10px] text-gray-400">{srv.durationMinutes || 45} mins dedicated suite</p>
                </div>
                <span className="font-serif font-black text-sm text-white">
                  {formatCurrencyINR(srv.price)}
                </span>
              </div>
            ))
          ) : (
            <div className="py-2.5 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-white">{booking.serviceName || 'Custom Salon Treatment'}</p>
                <p className="text-[10px] text-gray-400">45 mins dedicated suite</p>
              </div>
              <span className="font-serif font-black text-sm text-white">
                {formatCurrencyINR(booking.price || 750)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Salon Location & Policy */}
      <div className="biz-glass-panel rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3 text-xs text-gray-300">
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-white text-sm">
              {booking.salonName || 'RohitRoyal Haute Sanctuary'}
            </p>
            <p className="text-gray-400 text-xs mt-0.5">
              {booking.salonAddress || 'Inner Circle, Block C, Connaught Place, New Delhi — 110001'}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <a
                href="tel:+919810023456"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white text-[11px] font-semibold border border-white/10"
              >
                <Phone className="w-3 h-3 text-emerald-400" />
                <span>Call Concierge: +91 98100 23456</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/10 text-[11px] text-gray-400 leading-relaxed">
          <p>
            <strong>Reschedule & Cancellation Policy:</strong> You may reschedule or cancel your appointment free of charge up to 2 hours prior to the scheduled slot via your account dashboard or concierge call.
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <a
          href={`/api/invoices/${bookingRef}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border border-white/20 transition-all hover:scale-105"
        >
          <Download className="w-4 h-4 text-amber-400" />
          <span>Download Tax Receipt</span>
        </a>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Link
            href="/appointments"
            className="flex-1 sm:flex-none px-6 py-3 rounded-full bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white font-black text-xs uppercase tracking-wider text-center shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2"
          >
            <span>My Bookings</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/"
            className="flex-1 sm:flex-none px-5 py-3 rounded-full bg-[#050B14] hover:bg-black text-gray-300 font-bold text-xs uppercase tracking-wider text-center border border-white/10"
          >
            Home
          </Link>
        </div>
      </div>

    </div>
  );
}

export default function BookingConfirmationPage() {
  return (
    <div className="min-h-screen bg-[#050B14] py-8">
      <Suspense fallback={
        <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
          <RefreshCw className="w-8 h-8 text-[#C2185B] animate-spin" />
          <p className="text-gray-300 font-serif text-base">Loading Booking Details...</p>
        </div>
      }>
        <BookingConfirmationContent />
      </Suspense>
    </div>
  );
}
