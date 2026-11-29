'use client';

import React, { useState } from 'react';
import { 
  FileText, Search, Shield, User, Clock, CheckCircle2, 
  AlertTriangle, Key
} from 'lucide-react';

interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  target: string;
  ipAddress: string;
  timestamp: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
}

export default function CMSAuditLogsPage() {
  const [logs] = useState<AuditLog[]>([
    {
      id: 'log_01',
      userId: 'usr-01',
      userName: 'Master Rohit (Super Admin)',
      action: 'SERVICE_UPDATE',
      target: 'Updated price for Royal Fade Haircut to ₹499',
      ipAddress: '103.21.124.9',
      timestamp: '2024-11-20 16:45:10',
      status: 'SUCCESS'
    },
    {
      id: 'log_02',
      userId: 'usr-02',
      userName: 'Vikram Singh (Shop Admin)',
      action: 'BOOKING_STATUS_CHANGE',
      target: 'Changed BK-1002 status from Pending to Confirmed',
      ipAddress: '115.112.50.81',
      timestamp: '2024-11-20 15:20:00',
      status: 'SUCCESS'
    },
    {
      id: 'log_03',
      userId: 'usr-01',
      userName: 'Master Rohit (Super Admin)',
      action: 'COUPON_CREATE',
      target: 'Created code ROYAL20 (20% OFF)',
      ipAddress: '103.21.124.9',
      timestamp: '2024-11-19 19:10:45',
      status: 'SUCCESS'
    },
    {
      id: 'log_04',
      userId: 'unknown',
      userName: 'Guest / External',
      action: 'LOGIN_FAILED',
      target: 'Failed login attempt for admin@example.com (Invalid Password)',
      ipAddress: '49.36.120.15',
      timestamp: '2024-11-19 08:34:12',
      status: 'WARNING'
    }
  ]);

  const [search, setSearch] = useState('');

  const filtered = logs.filter(l => 
    l.userName.toLowerCase().includes(search.toLowerCase()) ||
    l.action.toLowerCase().includes(search.toLowerCase()) ||
    l.target.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-amber-500" /> Security & Activity Audit Logs
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Immutable administrative event stream recording all sensitive actions, edits and logins</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-[#161616] p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center gap-3">
        <Search className="w-4 h-4 text-neutral-400" />
        <input
          type="text"
          placeholder="Search by user, action type or target resource..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-transparent border-none text-sm text-neutral-900 dark:text-white focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-sm min-w-[700px]">
            <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Actor</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Description / Target</th>
                <th className="px-6 py-4">IP Address</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60 font-mono text-xs">
              {filtered.map(l => (
                <tr key={l.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                  <td className="px-6 py-4 text-neutral-500 whitespace-nowrap">
                    {l.timestamp}
                  </td>
                  <td className="px-6 py-4 font-sans font-medium text-neutral-900 dark:text-white">
                    {l.userName}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-amber-500 font-semibold">
                      {l.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-sans text-neutral-700 dark:text-neutral-300 max-w-sm">
                    {l.target}
                  </td>
                  <td className="px-6 py-4 text-neutral-400">
                    {l.ipAddress}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                      l.status === 'SUCCESS'
                        ? 'bg-emerald-500/10 text-emerald-500'
                        : l.status === 'WARNING'
                        ? 'bg-amber-500/10 text-amber-500'
                        : 'bg-rose-500/10 text-rose-500'
                    }`}>
                      {l.status}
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
