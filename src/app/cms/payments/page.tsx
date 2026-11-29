'use client';

import React, { useState, useEffect } from 'react';
import { 
  CreditCard, Search, Download, Filter, CheckCircle2, 
  Clock, AlertCircle, ArrowUpRight, DollarSign, RefreshCw,
  FileSpreadsheet, ShieldAlert, RotateCcw, Check, X, ShieldCheck
} from 'lucide-react';
import { formatCurrencyINR } from '@/lib/utils';
import { useToast } from '@/context/ToastContext';

interface PaymentRecord {
  id: string;
  orderId: string;
  bookingId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  amount: number;
  method: string;
  status: 'PAID' | 'CAPTURED' | 'FAILED' | 'PENDING' | 'UNPAID' | 'AWAITING_PAYMENT' | 'REFUNDED';
  date: string;
  rawPaymentId?: string;
}

interface PaymentMetrics {
  totalRevenue: number;
  successfulCount: number;
  pendingUnpaidCount: number;
  payAfterServiceCount: number;
  refundedCount: number;
  refundedAmount: number;
  totalTransactions: number;
}

export default function CMSPaymentsPage() {
  const toast = useToast();
  const [records, setRecords] = useState<PaymentRecord[]>([]);
  const [metrics, setMetrics] = useState<PaymentMetrics>({
    totalRevenue: 0,
    successfulCount: 0,
    pendingUnpaidCount: 0,
    payAfterServiceCount: 0,
    refundedCount: 0,
    refundedAmount: 0,
    totalTransactions: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Manual payment modal state
  const [selectedForManualPay, setSelectedForManualPay] = useState<PaymentRecord | null>(null);
  const [manualMethod, setManualMethod] = useState<'CASH' | 'DESK_UPI'>('CASH');
  const [isSubmittingManual, setIsSubmittingManual] = useState(false);

  // Refund modal state
  const [selectedForRefund, setSelectedForRefund] = useState<PaymentRecord | null>(null);
  const [refundReason, setRefundReason] = useState('Customer cancellation request');
  const [refundAmount, setRefundAmount] = useState<number>(0);
  const [isSubmittingRefund, setIsSubmittingRefund] = useState(false);

  const fetchPayments = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/cms/payments');
      const data = await res.json();
      if (data.success) {
        setRecords(data.records || []);
        if (data.metrics) {
          setMetrics(data.metrics);
        }
      } else {
        toast.error('Failed to load payments', data.message);
      }
    } catch (err: any) {
      toast.error('Error fetching payments', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // Filter records
  const filtered = records.filter(p => {
    const term = searchTerm.toLowerCase();
    const matchSearch = 
      (p.orderId && p.orderId.toLowerCase().includes(term)) ||
      (p.bookingId && p.bookingId.toLowerCase().includes(term)) ||
      (p.customerName && p.customerName.toLowerCase().includes(term)) ||
      (p.customerPhone && p.customerPhone.includes(term)) ||
      (p.id && p.id.toLowerCase().includes(term));

    let matchStatus = true;
    if (statusFilter === 'PAID') {
      matchStatus = p.status === 'PAID' || p.status === 'CAPTURED';
    } else if (statusFilter === 'UNPAID') {
      matchStatus = p.status === 'PENDING' || p.status === 'UNPAID' || p.status === 'AWAITING_PAYMENT';
    } else if (statusFilter === 'REFUNDED') {
      matchStatus = p.status === 'REFUNDED';
    } else if (statusFilter === 'FAILED') {
      matchStatus = p.status === 'FAILED';
    }

    return matchSearch && matchStatus;
  });

  // Export CSV
  const handleExportCSV = () => {
    if (filtered.length === 0) {
      toast.error('No Records', 'No transactions found to export.');
      return;
    }

    const headers = ['Transaction ID', 'Order ID', 'Booking ID', 'Customer Name', 'Customer Phone', 'Payment Method', 'Amount (INR)', 'Status', 'Date'];
    const rows = filtered.map(r => [
      `"${r.id}"`,
      `"${r.orderId}"`,
      `"${r.bookingId}"`,
      `"${r.customerName}"`,
      `"${r.customerPhone || ''}"`,
      `"${r.method}"`,
      r.amount,
      `"${r.status}"`,
      `"${r.date}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rohitroyal_payments_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('CSV Exported Successfully!', `${filtered.length} transactions exported.`);
  };

  // Submit Manual Payment Confirmation
  const handleConfirmManualPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForManualPay) return;

    setIsSubmittingManual(true);
    try {
      const res = await fetch('/api/cms/payments/confirm-manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: selectedForManualPay.bookingId,
          paymentMethod: manualMethod,
          amount: selectedForManualPay.amount,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Desk Payment Confirmed!', `Booking ${selectedForManualPay.bookingId} marked as paid via ${manualMethod}.`);
        setSelectedForManualPay(null);
        fetchPayments();
      } else {
        toast.error('Failed to confirm payment', data.message);
      }
    } catch (err: any) {
      toast.error('Network Error', err.message);
    } finally {
      setIsSubmittingManual(false);
    }
  };

  // Submit Refund
  const handleProcessRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForRefund) return;

    setIsSubmittingRefund(true);
    try {
      const res = await fetch('/api/payments/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: selectedForRefund.rawPaymentId || selectedForRefund.id,
          bookingId: selectedForRefund.bookingId,
          amount: refundAmount || selectedForRefund.amount,
          reason: refundReason,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Refund Processed Successfully!', `₹${refundAmount || selectedForRefund.amount} refunded for booking ${selectedForRefund.bookingId}.`);
        setSelectedForRefund(null);
        fetchPayments();
      } else {
        toast.error('Refund Failed', data.error || data.message);
      }
    } catch (err: any) {
      toast.error('Error initiating refund', err.message);
    } finally {
      setIsSubmittingRefund(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-[#C2185B]" /> Razorpay Payment Gateway & Ledger
          </h1>
          <p className="text-neutral-500 text-sm mt-1">
            Real-time synchronization between Razorpay, MongoDB, and in-salon desk collections
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchPayments}
            disabled={isLoading}
            className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all flex items-center gap-1.5 text-xs font-semibold"
            title="Refresh Ledger"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md hover:scale-105 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Revenue */}
        <div className="bg-white dark:bg-[#161616] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Total Captured Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-neutral-900 dark:text-white font-serif">
            {formatCurrencyINR(metrics.totalRevenue)}
          </div>
          <div className="text-[11px] text-emerald-500 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> {metrics.successfulCount} Successful Payments
          </div>
        </div>

        {/* Card 2: Online Razorpay */}
        <div className="bg-white dark:bg-[#161616] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Razorpay Online Payments</span>
            <ShieldCheck className="w-4 h-4 text-[#0066FF]" />
          </div>
          <div className="text-2xl font-black text-neutral-900 dark:text-white font-serif">
            {metrics.successfulCount}
          </div>
          <div className="text-[11px] text-[#0066FF] font-semibold flex items-center gap-1">
            <span>100% Cryptographic HMAC Verified</span>
          </div>
        </div>

        {/* Card 3: Pay After Service / Pending Desk */}
        <div className="bg-white dark:bg-[#161616] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Pay After Service (Desk)</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-neutral-900 dark:text-white font-serif">
            {metrics.pendingUnpaidCount} Pending
          </div>
          <div className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
            <span>Collect in cash or salon UPI</span>
          </div>
        </div>

        {/* Card 4: Refunds */}
        <div className="bg-white dark:bg-[#161616] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Total Refunds Issued</span>
            <RotateCcw className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-rose-500 font-serif">
            {formatCurrencyINR(metrics.refundedAmount)}
          </div>
          <div className="text-[11px] text-rose-500 font-semibold flex items-center gap-1">
            <span>{metrics.refundedCount} refund transactions</span>
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-[#161616] p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search booking ID, customer name, phone, order or payment ID..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs sm:text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-[#C2185B]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'All Transactions', key: 'ALL' },
            { label: 'Paid / Captured', key: 'PAID' },
            { label: 'Unpaid / Desk Pending', key: 'UNPAID' },
            { label: 'Refunded', key: 'REFUNDED' },
            { label: 'Failed', key: 'FAILED' },
          ].map(st => (
            <button
              key={st.key}
              onClick={() => setStatusFilter(st.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === st.key
                  ? 'bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs sm:text-sm min-w-[750px]">
            <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Booking & Customer</th>
                <th className="px-5 py-3.5">Transaction ID</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Payment Status</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-neutral-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#C2185B]" />
                    <p>Loading payments ledger from MongoDB...</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-neutral-400">
                    No transactions found matching your criteria.
                  </td>
                </tr>
              ) : (
                filtered.map(p => {
                  const isPaid = p.status === 'PAID' || p.status === 'CAPTURED';
                  const isUnpaid = p.status === 'PENDING' || p.status === 'UNPAID' || p.status === 'AWAITING_PAYMENT';
                  const isRefunded = p.status === 'REFUNDED';
                  const isFailed = p.status === 'FAILED';

                  return (
                    <tr key={p.id} className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/30 transition-colors">
                      {/* Booking & Customer */}
                      <td className="px-5 py-4">
                        <div className="font-bold text-neutral-900 dark:text-white">{p.customerName}</div>
                        <div className="text-[11px] text-amber-500 font-mono font-bold">{p.bookingId}</div>
                        {p.customerPhone && (
                          <div className="text-[10px] text-neutral-400">{p.customerPhone}</div>
                        )}
                      </td>

                      {/* Transaction ID */}
                      <td className="px-5 py-4">
                        <div className="font-mono text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                          {p.id}
                        </div>
                        <div className="text-[10px] text-neutral-400 font-mono">{p.orderId}</div>
                      </td>

                      {/* Method */}
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 text-[11px] font-bold rounded-lg ${
                          p.method.includes('ONLINE') || p.method.includes('RAZORPAY')
                            ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                            : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        }`}>
                          {p.method === 'PAY_AT_SALON' ? 'Pay After Service' : p.method}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="px-5 py-4 font-bold text-neutral-900 dark:text-white">
                        {formatCurrencyINR(p.amount)}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full inline-flex items-center gap-1 ${
                          isPaid
                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                            : isUnpaid
                            ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                            : isRefunded
                            ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                            : 'bg-neutral-500/10 text-neutral-400'
                        }`}>
                          {isPaid && <CheckCircle2 className="w-3 h-3" />}
                          {isUnpaid && <Clock className="w-3 h-3" />}
                          {isRefunded && <RotateCcw className="w-3 h-3" />}
                          <span>{p.status}</span>
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-5 py-4 text-xs text-neutral-500">
                        {p.date}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* If Pay After Service & Unpaid: Allow Desk Payment Confirmation */}
                          {isUnpaid && (
                            <button
                              onClick={() => {
                                setSelectedForManualPay(p);
                                setManualMethod('CASH');
                              }}
                              className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-sm flex items-center gap-1"
                              title="Confirm cash or UPI collection at desk"
                            >
                              <Check className="w-3 h-3" />
                              <span>Collect at Desk</span>
                            </button>
                          )}

                          {/* If Paid Online: Allow Refund */}
                          {isPaid && (
                            <button
                              onClick={() => {
                                setSelectedForRefund(p);
                                setRefundAmount(p.amount);
                              }}
                              className="px-2.5 py-1 text-xs font-bold rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/30 transition-all flex items-center gap-1"
                              title="Process Refund via Razorpay"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Refund</span>
                            </button>
                          )}

                          {/* Invoice Download */}
                          <a
                            href={`/api/invoices/${p.bookingId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-[#C2185B] bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 rounded-lg transition-colors"
                            title="Download Tax Receipt"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: Manual Desk Payment Confirmation */}
      {selectedForManualPay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="max-w-md w-full bg-white dark:bg-[#161616] rounded-3xl p-6 border border-neutral-200 dark:border-neutral-800 shadow-2xl space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h3 className="font-serif font-bold text-lg text-neutral-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                Confirm Desk Collection
              </h3>
              <button
                onClick={() => setSelectedForManualPay(null)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-neutral-600 dark:text-neutral-300 space-y-1.5 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900">
              <p>• <strong>Booking ID:</strong> {selectedForManualPay.bookingId}</p>
              <p>• <strong>Guest:</strong> {selectedForManualPay.customerName}</p>
              <p>• <strong>Amount to Collect:</strong> {formatCurrencyINR(selectedForManualPay.amount)}</p>
            </div>

            <form onSubmit={handleConfirmManualPayment} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1.5">
                  Collection Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setManualMethod('CASH')}
                    className={`py-2 px-3 rounded-xl font-bold border transition-all text-center ${
                      manualMethod === 'CASH'
                        ? 'bg-emerald-500 text-white border-emerald-500 shadow-md'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700'
                    }`}
                  >
                    Cash Payment
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualMethod('DESK_UPI')}
                    className={`py-2 px-3 rounded-xl font-bold border transition-all text-center ${
                      manualMethod === 'DESK_UPI'
                        ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-md'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700'
                    }`}
                  >
                    Desk UPI / QR Code
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingManual}
                  className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider transition-all"
                >
                  {isSubmittingManual ? 'Updating...' : `Confirm ₹${selectedForManualPay.amount} Received`}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedForManualPay(null)}
                  className="px-4 py-3 rounded-xl bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Refund Management */}
      {selectedForRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="max-w-md w-full bg-white dark:bg-[#161616] rounded-3xl p-6 border border-neutral-200 dark:border-neutral-800 shadow-2xl space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h3 className="font-serif font-bold text-lg text-rose-500 flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-rose-500" />
                Issue Online Refund
              </h3>
              <button
                onClick={() => setSelectedForRefund(null)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-neutral-600 dark:text-neutral-300 space-y-1.5 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900">
              <p>• <strong>Booking ID:</strong> {selectedForRefund.bookingId}</p>
              <p>• <strong>Customer:</strong> {selectedForRefund.customerName}</p>
              <p>• <strong>Original Payment ID:</strong> {selectedForRefund.id}</p>
              <p>• <strong>Original Amount:</strong> {formatCurrencyINR(selectedForRefund.amount)}</p>
            </div>

            <form onSubmit={handleProcessRefund} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1.5">
                  Refund Amount (INR)
                </label>
                <input
                  type="number"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(Number(e.target.value))}
                  max={selectedForRefund.amount}
                  min={1}
                  required
                  className="w-full px-3.5 py-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1.5">
                  Reason for Refund
                </label>
                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  required
                  rows={3}
                  className="w-full px-3.5 py-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingRefund}
                  className="flex-1 py-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs uppercase tracking-wider transition-all"
                >
                  {isSubmittingRefund ? 'Processing...' : `Issue ₹${refundAmount} Refund`}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedForRefund(null)}
                  className="px-4 py-3 rounded-xl bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
