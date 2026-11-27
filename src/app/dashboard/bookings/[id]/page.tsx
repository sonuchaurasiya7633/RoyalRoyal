'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { 
  Calendar, Clock, Scissors, MapPin, Download, 
  ChevronLeft, CheckCircle2, AlertCircle, RefreshCw, XCircle,
  Phone, User, CreditCard, ShieldCheck
} from 'lucide-react';

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = (params?.id as string) || 'BK-1001';

  const [booking, setBooking] = useState({
    id: bookingId,
    serviceName: 'Royal Fade & Signature Beard Sculpting',
    date: '2024-11-25',
    time: '04:00 PM',
    duration: '45 mins',
    stylist: 'Rohit Sharma (Master Artisan)',
    stylistPhone: '+91 98765 43210',
    price: 899,
    tax: 161.82,
    total: 1060.82,
    status: 'Confirmed',
    paymentStatus: 'PAID',
    paymentMethod: 'Razorpay UPI (pay_98a7sdf)',
    location: 'RohitRoyal Saloon, Royal Crest Galleria, Link Road, Mumbai',
    customerNotes: 'Require taper fade with razor lineup and beard oil finish.',
    timeline: [
      { step: 'Booking Requested', time: '2024-11-20 14:10', done: true },
      { step: 'Payment Verified', time: '2024-11-20 14:12', done: true },
      { step: 'Confirmed by Salon', time: '2024-11-20 14:15', done: true },
      { step: 'Stylist Assigned', time: '2024-11-20 14:15', done: true },
      { step: 'Completed', time: 'Pending session', done: false },
    ]
  });

  const [isCancelled, setIsCancelled] = useState(false);

  // Real-time EventSource listener
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const eventSource = new EventSource('/api/realtime/events');
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data?.bookingId === bookingId && data?.status) {
            setBooking(prev => ({ ...prev, status: data.status }));
          }
        } catch (e) {
          // ignore parsing error
        }
      };
      return () => eventSource.close();
    } catch (e) {
      // SSE not available
    }
  }, [bookingId]);

  const handleCancelBooking = () => {
    if (confirm('Are you sure you want to cancel this booking? A 100% refund will be credited back via Razorpay.')) {
      setIsCancelled(true);
      setBooking(prev => ({ ...prev, status: 'Cancelled' }));
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back button */}
      <div>
        <Link
          href="/dashboard/bookings"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-amber-500 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to My Bookings
        </Link>
      </div>

      {/* Header Banner */}
      <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="font-mono text-sm font-bold text-amber-500 bg-amber-500/10 px-3 py-1 rounded-lg">
              {booking.id}
            </span>
            <span className={`px-3 py-1 text-xs font-bold rounded-full ${
              booking.status === 'Confirmed'
                ? 'bg-blue-500/10 text-blue-500'
                : booking.status === 'Cancelled'
                ? 'bg-rose-500/10 text-rose-500'
                : 'bg-emerald-500/10 text-emerald-500'
            }`}>
              {booking.status}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white mt-2">
            {booking.serviceName}
          </h1>
          <p className="text-neutral-500 text-xs mt-1">Duration: {booking.duration} • Scheduled on {booking.date} at {booking.time}</p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`/api/invoices/${booking.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 text-neutral-800 dark:text-neutral-200 rounded-xl text-xs font-medium flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4 text-amber-500" /> Download Invoice
          </a>
          {!isCancelled && booking.status !== 'Cancelled' && (
            <button
              onClick={handleCancelBooking}
              className="px-4 py-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-medium transition-colors"
            >
              Cancel Appointment
            </button>
          )}
        </div>
      </div>

      {/* Live Timeline & Realtime tracking */}
      <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-neutral-900 dark:text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-500" /> Real-Time Service Progress
        </h3>

        <div className="relative pl-6 border-l-2 border-neutral-200 dark:border-neutral-800 space-y-6 my-4">
          {booking.timeline.map((step, idx) => (
            <div key={idx} className="relative">
              <div className={`absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 ${
                step.done
                  ? 'bg-amber-500 border-amber-500'
                  : 'bg-white dark:bg-[#161616] border-neutral-300 dark:border-neutral-700'
              }`} />
              <div className="text-sm font-semibold text-neutral-900 dark:text-white">
                {step.step}
              </div>
              <div className="text-xs text-neutral-400 mt-0.5">
                {step.time}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Salon & Stylist */}
        <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
          <h3 className="font-bold text-base text-neutral-900 dark:text-white flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
            <Scissors className="w-5 h-5 text-amber-500" /> Stylist & Venue
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <div className="text-xs text-neutral-400">Assigned Stylist</div>
              <div className="font-semibold text-neutral-900 dark:text-white">{booking.stylist}</div>
              <div className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-0.5">
                <Phone className="w-3 h-3" /> {booking.stylistPhone}
              </div>
            </div>
            <div>
              <div className="text-xs text-neutral-400">Salon Location</div>
              <div className="text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-1.5 mt-1">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{booking.location}</span>
              </div>
            </div>
            {booking.customerNotes && (
              <div>
                <div className="text-xs text-neutral-400">Customer Instructions</div>
                <div className="text-xs italic text-neutral-600 dark:text-neutral-400 mt-0.5 bg-neutral-50 dark:bg-neutral-900 p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800">
                  "{booking.customerNotes}"
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
          <h3 className="font-bold text-base text-neutral-900 dark:text-white flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
            <CreditCard className="w-5 h-5 text-amber-500" /> Payment & Billing
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-neutral-600 dark:text-neutral-400 text-xs">
              <span>Service Subtotal</span>
              <span>₹{booking.price}</span>
            </div>
            <div className="flex justify-between text-neutral-600 dark:text-neutral-400 text-xs">
              <span>GST (18%)</span>
              <span>₹{booking.tax}</span>
            </div>
            <div className="flex justify-between font-bold text-neutral-900 dark:text-white text-base pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <span>Total Paid</span>
              <span className="text-amber-500">₹{booking.total}</span>
            </div>
            <div className="text-[11px] text-neutral-400 pt-2 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Razorpay Verified Transaction</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
