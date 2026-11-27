'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ComplaintStatus } from '@/types';
import {
  MessageSquare, AlertCircle, CheckCircle2, Send, ShieldAlert,
  ArrowUpRight, Clock, HelpCircle, FileText, ChevronDown, ChevronUp
} from 'lucide-react';

export default function ComplaintsPage() {
  const { complaints, currentUser, createComplaint, salons } = useApp();
  
  const [selectedSalonId, setSelectedSalonId] = useState<string>(salons[0]?.id || '');
  const [appointmentRef, setAppointmentRef] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [submittedModal, setSubmittedModal] = useState<any>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filter complaints related to this customer
  const userComplaints = currentUser ? complaints.filter(c => c.userId === currentUser.id) : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    const chosenSalon = salons.find(s => s.id === selectedSalonId) || salons[0];

    const userId = currentUser ? currentUser.id : 'guest-user';
    const custName = currentUser ? currentUser.name : 'Valued Customer';
    const custEmail = currentUser ? currentUser.email : 'guest@rohitroyal.com';
    const custPhone = currentUser ? (currentUser.phone || '+91 98765 43210') : '+91 98765 43210';

    const created = createComplaint({
      salonId: chosenSalon.id,
      salonName: chosenSalon.name,
      userId,
      customerName: custName,
      customerEmail: custEmail,
      customerPhone: custPhone,
      appointmentId: appointmentRef.trim() || undefined,
      subject,
      description,
      status: 'OPEN',
      isEscalatedToSuperAdmin: false
    });

    setSubmittedModal(created);
    setSubject('');
    setDescription('');
    setAppointmentRef('');
  };

  const getStatusColor = (status: ComplaintStatus) => {
    switch (status) {
      case 'OPEN':
        return 'bg-amber-950/80 light:bg-amber-100 border-amber-600 text-amber-300 light:text-amber-800';
      case 'IN_REVIEW':
        return 'bg-[#C2185B]/20 light:bg-pink-100 border-[#C2185B] text-[#E0F2FE] light:text-[#C2185B]';
      case 'RESOLVED':
        return 'bg-emerald-950/80 light:bg-emerald-100 border-emerald-600 text-emerald-300 light:text-emerald-800';
      case 'ESCALATED':
        return 'bg-rose-950/80 light:bg-rose-100 border-rose-600 text-rose-300 light:text-rose-800 font-bold';
      default:
        return 'bg-gray-800 text-gray-300';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-[#E0F2FE] light:text-[#C2185B] text-xs font-bold uppercase tracking-wider">
          Client Protection & Redressal
        </span>
        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white light:text-slate-900">
          Complaints & <span className="raspberry-gradient">Support Concierge</span>
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 light:text-slate-600">
          At RohitRoyal, client satisfaction is our foremost priority. Register service queries, billing questions, or stylist feedback. Every ticket receives an indelible reference number and direct manager review.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Form: Submit Complaint */}
        <div className="glass-card border border-[#2C0F27] light:border-pink-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl h-fit">
          <div className="space-y-1 border-b border-[#2C0F27] light:border-pink-100 pb-4">
            <h3 className="text-lg font-serif font-bold text-white light:text-slate-900">Log a Support Ticket</h3>
            <p className="text-xs text-gray-400 light:text-slate-500">
              Assigned directly to Branch Managers with 24-hr resolution oversight.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 light:text-slate-700 mb-1">Select Salon Branch</label>
              <select
                value={selectedSalonId}
                onChange={(e) => setSelectedSalonId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#180B1B] light:bg-slate-50 border border-[#2C0F27] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B]"
              >
                {salons.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.city})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 light:text-slate-700 mb-1">Appointment Reference (Optional)</label>
              <input
                type="text"
                placeholder="e.g. RR-2026-9011"
                value={appointmentRef}
                onChange={(e) => setAppointmentRef(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#180B1B] light:bg-slate-50 border border-[#2C0F27] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 placeholder-gray-500 focus:outline-none focus:border-[#C2185B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 light:text-slate-700 mb-1">Subject / Query Title</label>
              <input
                type="text"
                placeholder="e.g. Stylist preference, delayed slot, payment enquiry"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#180B1B] light:bg-slate-50 border border-[#2C0F27] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 placeholder-gray-500 focus:outline-none focus:border-[#C2185B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 light:text-slate-700 mb-1">Detailed Description</label>
              <textarea
                rows={4}
                placeholder="Describe your concern in detail..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#180B1B] light:bg-slate-50 border border-[#2C0F27] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 placeholder-gray-500 focus:outline-none focus:border-[#C2185B]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] border border-[#E0F2FE]/30 text-white font-bold text-xs uppercase tracking-wider hover:opacity-95 shadow-md shadow-[#C2185B]/30 transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Formal Grievance</span>
            </button>
          </form>
        </div>

        {/* Right Section: My Active Grievances & Resolution Threads */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[#E0F2FE] light:text-[#C2185B] text-xs font-bold uppercase tracking-wider">Ticket Tracking</span>
              <h3 className="text-xl font-serif font-bold text-white light:text-slate-900">Your Registered Grievances</h3>
            </div>
            <span className="text-xs text-gray-400 light:text-slate-500">{userComplaints.length} Tickets</span>
          </div>

          {userComplaints.length === 0 ? (
            <div className="glass-card border border-[#2C0F27] light:border-pink-200 rounded-3xl p-12 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h4 className="text-base font-serif font-bold text-white light:text-slate-900">No active grievances</h4>
              <p className="text-xs text-gray-400 light:text-slate-500 max-w-sm mx-auto">
                You have no pending tickets. If you ever experience any inconvenience, our support system is here for you.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {userComplaints.map(cmp => {
                const isExpanded = expandedId === cmp.id;
                return (
                  <div
                    key={cmp.id}
                    className="glass-card border border-[#2C0F27] light:border-pink-200 rounded-3xl p-6 space-y-4 shadow-lg hover:border-[#E0F2FE]/40 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2C0F27] light:border-pink-100 pb-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono font-bold text-[#E0F2FE] light:text-[#C2185B]">{cmp.complaintNumber}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getStatusColor(cmp.status)}`}>
                            {cmp.status} {cmp.isEscalatedToSuperAdmin ? '• ESCALATED' : ''}
                          </span>
                        </div>
                        <h4 className="text-base font-serif font-bold text-white light:text-slate-900 mt-1">{cmp.subject}</h4>
                        <div className="text-xs text-gray-400 light:text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{cmp.salonName}</span>
                          <span>•</span>
                          <span>{new Date(cmp.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => setExpandedId(isExpanded ? null : cmp.id)}
                        className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-[#180B1B] light:bg-slate-100 border border-[#2C0F27] light:border-slate-300 text-xs text-gray-300 light:text-slate-700 hover:text-white flex items-center gap-1.5"
                      >
                        <span>{cmp.responses.length} Responses</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <p className="text-xs text-gray-300 light:text-slate-700 leading-relaxed bg-[#180B1B] light:bg-slate-50 p-4 rounded-2xl border border-[#2C0F27] light:border-slate-200">
                      {cmp.description}
                    </p>

                    {/* Responses Thread */}
                    {isExpanded && (
                      <div className="space-y-3 pt-3 border-t border-[#2C0F27] light:border-pink-100">
                        <span className="text-xs font-semibold text-gray-400 light:text-slate-500 block uppercase tracking-wider text-[10px]">
                          Official Communications ({cmp.responses.length})
                        </span>

                        {cmp.responses.length === 0 ? (
                          <div className="text-xs text-gray-500 italic p-3 bg-[#180B1B] light:bg-slate-50 rounded-2xl border border-[#2C0F27] light:border-slate-200">
                            The Shop Manager has received your query and is reviewing details. Expect resolution within 24 hours.
                          </div>
                        ) : (
                          cmp.responses.map(res => (
                            <div key={res.id} className="p-3.5 bg-[#200D22] light:bg-pink-50/50 border border-[#C2185B]/30 light:border-pink-200 rounded-2xl space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-[#E0F2FE] light:text-[#C2185B] flex items-center gap-1.5">
                                  <ShieldAlert className="w-3.5 h-3.5 text-[#C2185B]" />
                                  {res.authorName} ({res.authorRole})
                                </span>
                                <span className="text-gray-500 light:text-slate-400">{new Date(res.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <p className="text-xs text-gray-200 light:text-slate-800 leading-relaxed">{res.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Complaint Created Modal */}
      {submittedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-card border border-[#C2185B] rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-[#C2185B]/20 border border-[#C2185B] flex items-center justify-center mx-auto text-[#E0F2FE]">
              <CheckCircle2 className="w-6 h-6 text-[#C2185B]" />
            </div>

            <div>
              <h3 className="text-xl font-serif font-bold text-white light:text-slate-900">Grievance Registered</h3>
              <p className="text-xs text-gray-400 light:text-slate-500 mt-1">
                Your ticket has been cataloged under reference:
              </p>
              <div className="text-lg font-mono font-bold text-[#E0F2FE] light:text-[#C2185B] mt-2 bg-[#180B1B] light:bg-slate-100 p-2 rounded-xl border border-[#2C0F27] light:border-slate-300">
                {submittedModal.complaintNumber}
              </div>
            </div>

            <p className="text-xs text-gray-400 light:text-slate-500 leading-relaxed">
              Records on RohitRoyal are immutable and cannot be deleted by store personnel without platform audit logs.
            </p>

            <button
              onClick={() => setSubmittedModal(null)}
              className="w-full py-2.5 bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:opacity-90 transition-all shadow-md"
            >
              Continue
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
