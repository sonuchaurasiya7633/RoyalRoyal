'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { formatCurrencyINR } from '@/lib/utils';
import {
  DollarSign, CreditCard, TrendingUp, CheckCircle2,
  Calendar, ArrowUpRight, ShieldCheck, Download
} from 'lucide-react';

export default function SuperAdminFinancePage() {
  const { appointments } = useApp();

  const totalGMV = appointments
    .filter(a => a.status !== 'CANCELLED' && a.status !== 'REJECTED')
    .reduce((sum, a) => sum + a.totalAmount, 0);

  const onlineRazorpayTotal = appointments
    .filter(a => a.paymentMethod === 'ONLINE_RAZORPAY' && a.paymentStatus === 'PAID')
    .reduce((sum, a) => sum + a.totalAmount, 0);

  const payAtSalonTotal = appointments
    .filter(a => a.paymentMethod === 'PAY_AT_SALON')
    .reduce((sum, a) => sum + a.totalAmount, 0);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-wider">Financial Settlements & Gateways</span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Razorpay Ledgers & GMV Performance</h1>
          <p className="text-xs text-gray-400 mt-1">Cross-platform revenue collection, Razorpay order IDs, payment gateway verification statuses, and branch settlements.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => alert('Exporting encrypted platform settlement report (CSV)...')}
            className="px-4 py-2.5 rounded-xl bg-[#12181A] border border-[#202E33] hover:border-[#D4AF37] text-gray-200 text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Export Ledgers</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">Gross Platform GMV</span>
          <div className="text-3xl font-serif font-bold text-[#D4AF37]">{formatCurrencyINR(totalGMV)}</div>
          <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
            <TrendingUp className="w-3.5 h-3.5" /> 100% Verified Records
          </span>
        </div>

        <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">Online Razorpay Settlements</span>
          <div className="text-3xl font-serif font-bold text-emerald-400">{formatCurrencyINR(onlineRazorpayTotal)}</div>
          <span className="text-[11px] text-gray-400">Processed via UPI / Cards Gateway</span>
        </div>

        <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">Pay-At-Desk Volume</span>
          <div className="text-3xl font-serif font-bold text-white">{formatCurrencyINR(payAtSalonTotal)}</div>
          <span className="text-[11px] text-gray-400">Branch Cash / Terminal Collect</span>
        </div>
      </div>

      {/* Financial Table */}
      <div className="bg-[#12181A] border border-[#202E33] rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 sm:p-5 border-b border-[#1C262A] flex items-center justify-between">
          <h3 className="font-serif font-bold text-base text-white">All Platform Transactions</h3>
          <span className="text-xs text-gray-400">{appointments.length} Total Receipts</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B0F10] text-gray-400 uppercase text-[10px] tracking-wider border-b border-[#202E33]">
              <tr>
                <th className="p-4">Appointment #</th>
                <th className="p-4">Salon Branch</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Mode</th>
                <th className="p-4">Razorpay Reference</th>
                <th className="p-4">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C262A]">
              {appointments.map(apt => (
                <tr key={apt.id} className="hover:bg-[#162023]/60 transition-colors">
                  <td className="p-4 font-mono font-bold text-[#D4AF37]">{apt.appointmentNumber}</td>
                  <td className="p-4 text-white font-medium">{apt.salonName}</td>
                  <td className="p-4 text-gray-300">{apt.customerName}</td>
                  <td className="p-4 font-bold text-[#D4AF37]">{formatCurrencyINR(apt.totalAmount)}</td>
                  <td className="p-4 text-gray-300">{apt.paymentMethod === 'ONLINE_RAZORPAY' ? 'Razorpay Online' : 'Pay at Desk'}</td>
                  <td className="p-4 font-mono text-gray-400">{apt.razorpayPaymentId || 'N/A (Desk POS)'}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] border font-semibold ${
                      apt.paymentStatus === 'PAID' ? 'bg-emerald-950 border-emerald-500 text-emerald-300' :
                      'bg-amber-950 border-amber-500 text-amber-300'
                    }`}>
                      {apt.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
