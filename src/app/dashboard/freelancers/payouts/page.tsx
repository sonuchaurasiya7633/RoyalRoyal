'use client';

import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { formatCurrencyINR } from '@/lib/utils';
import { CreditCard, CheckCircle2, Clock, DollarSign, Filter, Search } from 'lucide-react';

export default function FreelancerPayoutsPage() {
  const { payouts, updatePayoutStatus, freelancerProfiles } = useCMS();
  const [filter, setFilter] = useState('ALL');

  const filtered = payouts.filter(p => filter === 'ALL' || p.status === filter);

  const totalPayoutRequested = payouts.reduce((sum, p) => sum + p.amount, 0);
  const totalPaid = payouts.filter(p => p.status === 'PAID').reduce((sum, p) => sum + p.amount, 0);
  const totalPending = payouts.filter(p => p.status === 'PENDING').reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Freelancer Payouts</h2>
          <p className="text-xs text-gray-400 mt-1">Review and process commission withdrawal requests from verified freelancers</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-gray-500">Total Requested</p>
          <p className="text-xl font-bold text-white light:text-slate-900 mt-1">{formatCurrencyINR(totalPayoutRequested)}</p>
        </div>
        <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-gray-500">Processed / Paid</p>
          <p className="text-xl font-bold text-emerald-400 mt-1">{formatCurrencyINR(totalPaid)}</p>
        </div>
        <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-gray-500">Pending Review</p>
          <p className="text-xl font-bold text-amber-400 mt-1">{formatCurrencyINR(totalPending)}</p>
        </div>
      </div>

      {/* Filter tab */}
      <div className="flex gap-2">
        {['ALL', 'PENDING', 'PROCESSING', 'PAID', 'FAILED'].map(st => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === st
                ? 'bg-[#0066FF] text-white'
                : 'bg-[#0D1214] text-gray-400 border border-[#1A2426] hover:border-slate-700'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-semibold">No payout requests found.</p>
            <p className="text-xs mt-1">When freelancers request a withdrawal, requests appear here for admin review.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#1A2426] light:border-slate-200 text-gray-500">
                  <th className="p-4">Payout #</th>
                  <th className="p-4">Freelancer ID</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Bank Details</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A2426] light:divide-slate-200">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-[#12181A] light:hover:bg-slate-50">
                    <td className="p-4 font-mono font-bold text-[#00D2FF]">{p.payoutNumber}</td>
                    <td className="p-4 text-gray-300 light:text-slate-700">{p.freelancerId}</td>
                    <td className="p-4 font-bold text-white light:text-slate-900">{formatCurrencyINR(p.amount)}</td>
                    <td className="p-4 text-gray-400 truncate max-w-xs">{p.bankDetails}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        p.status === 'PAID' ? 'bg-emerald-400/15 text-emerald-400' :
                        p.status === 'PENDING' ? 'bg-amber-400/15 text-amber-400' :
                        p.status === 'PROCESSING' ? 'bg-blue-400/15 text-blue-400' : 'bg-rose-400/15 text-rose-400'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500">{new Date(p.requestedAt).toLocaleDateString('en-IN')}</td>
                    <td className="p-4 text-right space-x-2">
                      {p.status !== 'PAID' && (
                        <button
                          onClick={() => updatePayoutStatus(p.id, 'PAID')}
                          className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-xs font-semibold"
                        >
                          Mark Paid
                        </button>
                      )}
                      {p.status === 'PENDING' && (
                        <button
                          onClick={() => updatePayoutStatus(p.id, 'PROCESSING')}
                          className="px-3 py-1 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 text-xs font-semibold"
                        >
                          Process
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
