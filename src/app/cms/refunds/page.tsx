'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import { 
  RotateCcw, Search, CheckCircle, Clock, AlertTriangle, 
  ArrowRight, ShieldAlert, DollarSign, RefreshCw, XCircle
} from 'lucide-react';
import { formatCurrencyINR } from '@/lib/utils';

interface RefundItem {
  id: string;
  refundId: string;
  paymentId: string;
  bookingId: string;
  customerName: string;
  amount: number;
  reason: string;
  status: 'PENDING' | 'PROCESSED' | 'REJECTED' | 'FAILED';
  requestedAt: string;
}

export default function CMSRefundsPage() {
  const toast = useToast();
  const [refunds, setRefunds] = useState<RefundItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchRefunds = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/payments/refund');
      const data = await res.json();
      if (data.success && Array.isArray(data.refunds)) {
        setRefunds(data.refunds);
      }
    } catch {
      toast.error('Network Error', 'Failed to retrieve refund records.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, []);

  const handleProcessRefund = async (r: RefundItem, action: 'PROCESSED' | 'REJECTED') => {
    setProcessingId(r.id);
    try {
      const res = await fetch('/api/payments/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: r.paymentId,
          bookingId: r.bookingId,
          amount: r.amount,
          reason: action === 'REJECTED' ? `Rejected by admin: ${r.reason}` : r.reason,
          processedBy: 'Super Admin'
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to process refund');
      }

      setRefunds(prev => prev.map(item => item.id === r.id ? { ...item, status: action } : item));
      toast.success(
        action === 'PROCESSED' ? 'Refund Processed' : 'Refund Rejected',
        `₹${r.amount} for booking ${r.bookingId} marked ${action}.`
      );
    } catch (err: any) {
      toast.error('Refund Execution Error', err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const filtered = refunds.filter(r => 
    (r.bookingId && r.bookingId.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (r.customerName && r.customerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (r.paymentId && r.paymentId.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (r.refundId && r.refundId.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-amber-500" /> Refund & Reversal Audit
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Review refund claims, dispute policies, and initiate Razorpay gateway reversals</p>
        </div>
        <button
          onClick={fetchRefunds}
          disabled={isLoading}
          className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-white transition-colors"
          title="Refresh Refunds"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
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

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-sm min-w-[700px]">
            <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Booking / Claim</th>
                <th className="px-6 py-4">Payment Ref</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Reason</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-neutral-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-amber-500" />
                    <span>Loading refund transactions...</span>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-neutral-400">
                    No refund claims match your search.
                  </td>
                </tr>
              ) : (
                filtered.map(r => (
                  <tr key={r.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono font-bold text-amber-500">{r.bookingId}</div>
                      <div className="text-xs text-neutral-400">{r.customerName}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-neutral-400">
                      {r.paymentId}
                    </td>
                    <td className="px-6 py-4 font-bold text-neutral-900 dark:text-white">
                      {formatCurrencyINR(r.amount)}
                    </td>
                    <td className="px-6 py-4 text-xs text-neutral-600 dark:text-neutral-300 max-w-xs truncate" title={r.reason}>
                      {r.reason}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-full inline-flex items-center gap-1 ${
                        r.status === 'PROCESSED'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : r.status === 'PENDING'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                      }`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-neutral-400">
                      {r.requestedAt}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {r.status === 'PENDING' ? (
                        <>
                          <button
                            disabled={processingId === r.id}
                            onClick={() => handleProcessRefund(r, 'PROCESSED')}
                            className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            disabled={processingId === r.id}
                            onClick={() => handleProcessRefund(r, 'REJECTED')}
                            className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-neutral-500 font-mono">Settled</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
