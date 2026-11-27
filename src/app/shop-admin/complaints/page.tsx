'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  MessageSquare, ShieldAlert, CheckCircle2, Clock,
  ArrowUpRight, Send, User, Phone, Check, AlertTriangle
} from 'lucide-react';

export default function ShopAdminComplaintsPage() {
  const { salons, complaints, respondToComplaint, escalateComplaint, resolveComplaint } = useApp();
  const mySalon = salons[0];
  const salonComplaints = complaints.filter(c => c.salonId === mySalon?.id);

  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');

  const handleSendReply = (e: React.FormEvent, complaintId: string) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    respondToComplaint(complaintId, replyText);
    setReplyText('');
    setActiveReplyId(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">Branch Dispute Desk</span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Customer Grievance & Support Center</h1>
          <p className="text-xs text-gray-400 mt-1">Review feedback, provide official branch responses, or escalate sensitive issues to Super Admin. Tickets cannot be deleted.</p>
        </div>

        <div className="flex items-center gap-2 bg-[#12181A] px-3.5 py-2 rounded-xl border border-[#202E33] text-xs">
          <span className="text-gray-400">Total Grievances:</span>
          <strong className="text-white font-bold">{salonComplaints.length}</strong>
        </div>
      </div>

      {/* Complaints List */}
      <div className="space-y-4">
        {salonComplaints.length === 0 ? (
          <div className="bg-[#12181A] border border-[#202E33] rounded-2xl p-12 text-center text-xs text-gray-400 space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <p className="font-semibold text-white">No active grievances on record</p>
            <p className="text-gray-500">Your branch maintains a pristine customer service index.</p>
          </div>
        ) : (
          salonComplaints.map(cmp => (
            <div
              key={cmp.id}
              className="bg-[#12181A] border border-[#202E33] hover:border-emerald-500/40 rounded-2xl p-6 space-y-4 transition-all shadow-lg"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C262A] pb-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono font-bold text-[#D4AF37]">{cmp.complaintNumber}</span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold ${
                      cmp.status === 'RESOLVED' ? 'bg-emerald-950 border-emerald-500 text-emerald-300' :
                      cmp.status === 'ESCALATED' ? 'bg-rose-950 border-rose-500 text-rose-300' :
                      'bg-amber-950 border-[#D4AF37] text-[#D4AF37]'
                    }`}>
                      {cmp.status} {cmp.isEscalatedToSuperAdmin ? '• ESCALATED TO SUPER ADMIN' : ''}
                    </span>
                  </div>
                  <h3 className="text-base font-serif font-bold text-white mt-1">
                    {cmp.subject}
                  </h3>
                  <div className="text-xs text-gray-400 flex items-center gap-3 mt-1">
                    <span>Client: <strong className="text-gray-200">{cmp.customerName}</strong></span>
                    <span>•</span>
                    <span>Phone: {cmp.customerPhone}</span>
                    <span>•</span>
                    <span>Created: {new Date(cmp.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {cmp.status !== 'RESOLVED' && (
                    <>
                      <button
                        onClick={() => resolveComplaint(cmp.id)}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark Resolved</span>
                      </button>

                      {!cmp.isEscalatedToSuperAdmin && (
                        <button
                          onClick={() => escalateComplaint(cmp.id)}
                          className="px-3.5 py-1.5 bg-rose-950/80 border border-rose-600 text-rose-300 hover:bg-rose-900 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Escalate to Platform Owner</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Customer Statement */}
              <div className="p-4 bg-[#0B0F10] border border-[#1C262A] rounded-xl space-y-1">
                <span className="text-gray-500 uppercase text-[10px] font-bold tracking-wider">Customer Description</span>
                <p className="text-xs text-gray-200 leading-relaxed">{cmp.description}</p>
              </div>

              {/* Response Log */}
              <div className="space-y-2 pt-2">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Audit Responses & Notes ({cmp.responses.length})</span>
                {cmp.responses.length === 0 ? (
                  <p className="text-xs text-gray-500 italic p-3 bg-[#0B0F10] rounded-xl border border-[#1C262A]">No responses posted yet. Send an update below.</p>
                ) : (
                  cmp.responses.map(res => (
                    <div key={res.id} className="p-3 bg-[#0e1618] border border-[#1C262A] rounded-xl text-xs space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          {res.authorName} ({res.authorRole})
                        </span>
                        <span className="text-gray-500">{new Date(res.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-gray-200">{res.message}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Reply Form */}
              <form onSubmit={(e) => handleSendReply(e, cmp.id)} className="pt-2 flex gap-2">
                <input
                  type="text"
                  placeholder="Type an official response or resolution message to the customer..."
                  value={activeReplyId === cmp.id ? replyText : ''}
                  onFocus={() => setActiveReplyId(cmp.id)}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="flex-1 px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl transition-all flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Response</span>
                </button>
              </form>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
