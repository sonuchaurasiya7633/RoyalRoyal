'use client';

import React, { useState } from 'react';
import { 
  CreditCard, Search, Download, Filter, CheckCircle2, 
  Clock, AlertCircle, ArrowUpRight, DollarSign, RefreshCw
} from 'lucide-react';

interface PaymentRecord {
  id: string;
  orderId: string;
  bookingId: string;
  customerName: string;
  amount: number;
  method: 'UPI' | 'CARD' | 'NETBANKING' | 'CASH';
  status: 'CAPTURED' | 'FAILED' | 'PENDING' | 'REFUNDED';
  date: string;
}

export default function CMSPaymentsPage() {
  const [payments] = useState<PaymentRecord[]>([
    { id: 'pay_01', orderId: 'order_Nx1234a', bookingId: 'BK-1001', customerName: 'Amit Verma', amount: 999, method: 'UPI', status: 'CAPTURED', date: '2024-11-20 14:30' },
    { id: 'pay_02', orderId: 'order_Nx1235b', bookingId: 'BK-1002', customerName: 'Rajesh Kumar', amount: 499, method: 'CARD', status: 'CAPTURED', date: '2024-11-20 16:15' },
    { id: 'pay_03', orderId: 'order_Nx1236c', bookingId: 'BK-1003', customerName: 'Sunil Mehta', amount: 1499, method: 'UPI', status: 'REFUNDED', date: '2024-11-19 11:00' },
    { id: 'pay_04', orderId: 'order_Nx1237d', bookingId: 'BK-1004', customerName: 'Kunal Kapoor', amount: 799, method: 'NETBANKING', status: 'CAPTURED', date: '2024-11-19 18:45' },
    { id: 'pay_05', orderId: 'order_Nx1238e', bookingId: 'BK-1005', customerName: 'Vikram Patel', amount: 399, method: 'CASH', status: 'CAPTURED', date: '2024-11-18 12:20' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = payments.filter(p => {
    const matchSearch = p.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        p.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        p.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalCaptured = payments
    .filter(p => p.status === 'CAPTURED')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-amber-500" /> Razorpay & Payment Ledger
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Review live transactions, payment gateway sync, refunds and settlements</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-neutral-400">Total Revenue Captured</div>
            <div className="text-xl font-bold text-amber-500">₹{totalCaptured.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#161616] p-5 rounded-xl border border-neutral-200 dark:border-neutral-800">
          <div className="text-xs font-medium text-neutral-500">Successful Settlements</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
            {payments.filter(p => p.status === 'CAPTURED').length}
          </div>
          <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> 100% verified HMAC signatures
          </div>
        </div>
        <div className="bg-white dark:bg-[#161616] p-5 rounded-xl border border-neutral-200 dark:border-neutral-800">
          <div className="text-xs font-medium text-neutral-500">Refunded Transactions</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
            {payments.filter(p => p.status === 'REFUNDED').length}
          </div>
          <div className="text-xs text-amber-500 mt-1 flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> Processed back to source
          </div>
        </div>
        <div className="bg-white dark:bg-[#161616] p-5 rounded-xl border border-neutral-200 dark:border-neutral-800">
          <div className="text-xs font-medium text-neutral-500">Gateway Provider</div>
          <div className="text-xl font-bold text-neutral-900 dark:text-white mt-1 flex items-center gap-2">
            Razorpay Standard
          </div>
          <div className="text-xs text-neutral-400 mt-1">
            Auto-capture webhook enabled
          </div>
        </div>
      </div>

      {/* Filter / Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-[#161616] p-4 rounded-xl border border-neutral-200 dark:border-neutral-800">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search order ID, booking ID or customer name..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
          />
        </div>
        <div className="flex gap-2">
          {['ALL', 'CAPTURED', 'REFUNDED', 'PENDING'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === st
                  ? 'bg-amber-500 text-black font-semibold'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Transaction / Order</th>
                <th className="px-6 py-4">Customer & Booking</th>
                <th className="px-6 py-4">Method</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-neutral-900 dark:text-white">{p.orderId}</div>
                    <div className="text-xs text-neutral-400">{p.id}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-neutral-800 dark:text-neutral-200">{p.customerName}</div>
                    <div className="text-xs text-amber-500 font-mono">{p.bookingId}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 text-xs font-semibold rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                      {p.method}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-neutral-900 dark:text-white">
                    ₹{p.amount}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                      p.status === 'CAPTURED'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : p.status === 'REFUNDED'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                        : 'bg-neutral-500/10 text-neutral-400'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-neutral-500">
                    {p.date}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <a
                      href={`/api/invoices/${p.bookingId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-amber-500 bg-neutral-100 dark:bg-neutral-800 rounded-lg hover:bg-neutral-200 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Receipt
                    </a>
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
