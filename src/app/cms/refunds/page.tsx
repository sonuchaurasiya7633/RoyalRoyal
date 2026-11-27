'use client';

import React, { useState } from 'react';
import { 
  RotateCcw, Search, CheckCircle, Clock, AlertTriangle, 
  ArrowRight, ShieldAlert, DollarSign
} from 'lucide-react';

interface RefundItem {
  id: string;
  paymentId: string;
  bookingId: string;
  customerName: string;
  amount: number;
  reason: string;
  status: 'PENDING' | 'PROCESSED' | 'REJECTED';
  requestedAt: string;
}

export default function CMSRefundsPage() {
  const [refunds, setRefunds] = useState<RefundItem[]>([
    {
      id: 'ref_01',
      paymentId: 'pay_03',
      bookingId: 'BK-1003',
      customerName: 'Sunil Mehta',
      amount: 1499,
      reason: 'Customer cancelled 24 hours in advance per salon policy',
      status: 'PROCESSED',
      requestedAt: '2024-11-19 11:30'
    },
    {
      id: 'ref_02',
      paymentId: 'pay_08',
      bookingId: 'BK-1009',
      customerName: 'Arjun Das',
      amount: 799,
      reason: 'Stylist emergency rescheduling unavailable',
      status: 'PENDING',
      requestedAt: '2024-11-20 09:15'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const handleProcessRefund = (id: string, action: 'PROCESSED' | 'REJECTED') => {
    setRefunds(prev => prev.map(r => r.id === id ? { ...r, status: action } : r));
  };

  const filtered = refunds.filter(r => 
    r.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.paymentId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-amber-500" /> Refund Management
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Review refund requests, cancel fees, and initiate automated Razorpay reversal</p>
        </div>
      </div>

      {/* Refunds Table */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800">
          <input
            type="text"
            placeholder="Search by Booking ID, customer or payment ID..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full sm:w-80 px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Refund ID</th>
                <th className="px-6 py-4">Customer & Booking</th>
                <th className="px-6 py-4">Reason</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60">
              {filtered.map(r => (
                <tr key={r.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-neutral-900 dark:text-white">{r.id}</div>
                    <div className="text-xs text-neutral-400">{r.paymentId}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-neutral-800 dark:text-neutral-200">{r.customerName}</div>
                    <div className="text-xs text-amber-500 font-mono">{r.bookingId}</div>
                  </td>
                  <td className="px-6 py-4 max-w-xs text-xs text-neutral-600 dark:text-neutral-400">
                    {r.reason}
                  </td>
                  <td className="px-6 py-4 font-bold text-neutral-900 dark:text-white">
                    ₹{r.amount}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                      r.status === 'PROCESSED'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : r.status === 'PENDING'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {r.status === 'PENDING' ? (
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleProcessRefund(r.id, 'PROCESSED')}
                          className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-xs font-semibold transition-all"
                        >
                          Approve & Refund
                        </button>
                        <button
                          onClick={() => handleProcessRefund(r.id, 'REJECTED')}
                          className="px-3 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded text-xs font-semibold transition-all"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-neutral-400">Settled</span>
                    )}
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
