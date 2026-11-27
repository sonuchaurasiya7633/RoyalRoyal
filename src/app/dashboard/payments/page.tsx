'use client';

import React, { useState } from 'react';
import { 
  CreditCard, Download, ExternalLink, Search, CheckCircle, 
  Clock, Shield, ArrowUpRight
} from 'lucide-react';

export default function UserPaymentsPage() {
  const [payments] = useState([
    {
      id: 'pay_98a7sdf',
      bookingId: 'BK-1001',
      serviceName: 'Royal Fade & Signature Beard Sculpting',
      date: '2024-11-20 14:12',
      amount: 1060.82,
      method: 'Razorpay UPI (GooglePay)',
      status: 'SUCCESS'
    },
    {
      id: 'pay_44b2mko',
      bookingId: 'BK-0982',
      serviceName: 'Executive Hair Wash & Scalp Massage',
      date: '2024-10-18 11:05',
      amount: 588.82,
      method: 'HDFC Credit Card (***4012)',
      status: 'SUCCESS'
    },
    {
      id: 'pay_12z9qwe',
      bookingId: 'BK-0950',
      serviceName: 'Beard Trimming & Charcoal Facial Mask',
      date: '2024-09-10 15:40',
      amount: 824.82,
      method: 'Razorpay UPI (PhonePe)',
      status: 'SUCCESS'
    }
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
          <CreditCard className="w-6 h-6 text-amber-500" /> Payment History & Receipts
        </h1>
        <p className="text-neutral-500 text-sm mt-1">
          Access your digital payment receipts, Razorpay transaction IDs, and downloadable tax invoices
        </p>
      </div>

      {/* List */}
      <div className="space-y-4">
        {payments.map(p => (
          <div
            key={p.id}
            className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-sm hover:border-amber-500/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  {p.id}
                </span>
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-emerald-500/10 text-emerald-500">
                  {p.status}
                </span>
              </div>
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                {p.serviceName}
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Paid via {p.method} • {p.date} • Ref: {p.bookingId}
              </p>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-neutral-100 dark:border-neutral-800">
              <div className="text-lg font-bold text-neutral-900 dark:text-white">
                ₹{p.amount.toFixed(2)}
              </div>
              <a
                href={`/api/invoices/${p.bookingId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 text-neutral-700 dark:text-neutral-300 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-amber-500" /> Tax Receipt
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
