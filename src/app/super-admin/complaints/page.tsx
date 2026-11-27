'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  AlertTriangle, ShieldAlert, CheckCircle2, FileText,
  Clock, Store, User, Check
} from 'lucide-react';

export default function SuperAdminComplaintsPage() {
  const { complaints, resolveComplaint } = useApp();

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-wider">Enterprise Audit Trail</span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Platform Grievance & Escalation Audits</h1>
          <p className="text-xs text-gray-400 mt-1">Cross-branch dispute oversight, escalated issues audit trail, and centralized administrative resolution enforcement.</p>
        </div>

        <div className="flex items-center gap-2 bg-[#12181A] px-3.5 py-2 rounded-xl border border-[#202E33] text-xs">
          <span className="text-gray-400">Total System Tickets:</span>
          <strong className="text-rose-400 font-bold">{complaints.length}</strong>
        </div>
      </div>

      {/* Escalated Warnings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-[#12181A] border border-[#202E33] space-y-1">
          <span className="text-gray-400 font-semibold block uppercase text-[10px]">Active Tickets</span>
          <div className="text-2xl font-serif font-bold text-white">{complaints.filter(c => c.status !== 'RESOLVED').length}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#12181A] border border-[#202E33] space-y-1">
          <span className="text-gray-400 font-semibold block uppercase text-[10px]">Escalated to Master</span>
          <div className="text-2xl font-serif font-bold text-rose-400">{complaints.filter(c => c.isEscalatedToSuperAdmin).length}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#12181A] border border-[#202E33] space-y-1">
          <span className="text-gray-400 font-semibold block uppercase text-[10px]">Resolved Satisfactorily</span>
          <div className="text-2xl font-serif font-bold text-emerald-400">{complaints.filter(c => c.status === 'RESOLVED').length}</div>
        </div>
      </div>

      {/* Complaints List */}
      <div className="space-y-4">
        {complaints.map(cmp => (
          <div
            key={cmp.id}
            className={`bg-[#12181A] border rounded-2xl p-6 space-y-4 transition-all shadow-lg ${
              cmp.isEscalatedToSuperAdmin
                ? 'border-rose-600/70 shadow-rose-950/20'
                : 'border-[#202E33] hover:border-[#D4AF37]/40'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C262A] pb-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono font-bold text-[#D4AF37]">{cmp.complaintNumber}</span>
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold ${
                    cmp.status === 'RESOLVED' ? 'bg-emerald-950 border-emerald-500 text-emerald-300' :
                    cmp.isEscalatedToSuperAdmin ? 'bg-rose-950 border-rose-500 text-rose-300 animate-pulse' :
                    'bg-amber-950 border-[#D4AF37] text-[#D4AF37]'
                  }`}>
                    {cmp.status} {cmp.isEscalatedToSuperAdmin ? '• ESCALATED' : ''}
                  </span>
                </div>
                <h3 className="text-base font-serif font-bold text-white mt-1">
                  {cmp.subject}
                </h3>
                <div className="text-xs text-gray-400 flex flex-wrap items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 text-emerald-400"><Store className="w-3.5 h-3.5" /> {cmp.salonName}</span>
                  <span>•</span>
                  <span>Client: {cmp.customerName} ({cmp.customerPhone})</span>
                  <span>•</span>
                  <span>Filed: {new Date(cmp.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {cmp.status !== 'RESOLVED' && (
                <button
                  onClick={() => resolveComplaint(cmp.id)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Enforce Platform Resolution</span>
                </button>
              )}
            </div>

            <div className="p-4 bg-[#0B0F10] border border-[#1C262A] rounded-xl text-xs space-y-1">
              <span className="text-gray-500 uppercase text-[10px] font-bold tracking-wider">Customer Description</span>
              <p className="text-gray-200 leading-relaxed">{cmp.description}</p>
            </div>

            {/* Audit Responses Trail */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                Immutable Resolution Trail ({cmp.responses.length})
              </span>

              {cmp.responses.map(res => (
                <div key={res.id} className="p-3 bg-[#0e1618] border border-[#1C262A] rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      {res.authorName} ({res.authorRole})
                    </span>
                    <span className="text-gray-500">{new Date(res.createdAt).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-gray-200">{res.message}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
