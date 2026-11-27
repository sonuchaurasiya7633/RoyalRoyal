'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Calendar, Clock, Scissors, MapPin, Download, 
  ExternalLink, ChevronRight, CheckCircle2, AlertCircle, RefreshCw
} from 'lucide-react';

export default function UserBookingsPage() {
  const [bookings] = useState([
    {
      id: 'BK-1001',
      serviceName: 'Royal Fade & Signature Beard Sculpting',
      date: '2024-11-25',
      time: '04:00 PM',
      stylist: 'Rohit Sharma (Master Artisan)',
      price: 899,
      status: 'Confirmed',
      paymentStatus: 'PAID',
    },
    {
      id: 'BK-0982',
      serviceName: 'Executive Hair Wash & Scalp Massage',
      date: '2024-10-18',
      time: '02:30 PM',
      stylist: 'Vikram Singh',
      price: 499,
      status: 'Completed',
      paymentStatus: 'PAID',
    },
    {
      id: 'BK-0950',
      serviceName: 'Beard Trimming & Charcoal Facial Mask',
      date: '2024-09-10',
      time: '06:00 PM',
      stylist: 'Rahul Sharma',
      price: 699,
      status: 'Completed',
      paymentStatus: 'PAID',
    }
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-amber-500" /> My Appointment Bookings
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Review your upcoming grooming sessions, track status in real-time, or download tax invoices</p>
        </div>
        <Link
          href="/#booking"
          className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md inline-flex items-center gap-2"
        >
          <Scissors className="w-4 h-4" /> Book New Session
        </Link>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {bookings.map(b => (
          <div
            key={b.id}
            className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-sm hover:border-amber-500/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-md">
                  {b.id}
                </span>
                <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                  b.status === 'Confirmed'
                    ? 'bg-blue-500/10 text-blue-500'
                    : 'bg-emerald-500/10 text-emerald-500'
                }`}>
                  {b.status}
                </span>
                <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">
                  {b.paymentStatus}
                </span>
              </div>

              <h3 className="font-bold text-lg text-neutral-900 dark:text-white">
                {b.serviceName}
              </h3>

              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  <span>{b.date}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>{b.time}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Scissors className="w-3.5 h-3.5 text-amber-500" />
                  <span>Stylist: {b.stylist}</span>
                </div>
              </div>
            </div>

            <div className="flex md:flex-col items-center md:items-end justify-between gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-neutral-100 dark:border-neutral-800">
              <div className="text-xl font-bold text-neutral-900 dark:text-white">
                ₹{b.price}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`/api/invoices/${b.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 text-neutral-700 dark:text-neutral-300 rounded-lg text-xs font-medium flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Invoice
                </a>
                <Link
                  href={`/dashboard/bookings/${b.id}`}
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-xs flex items-center gap-1"
                >
                  Details <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
