'use client';
import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { FreelancerApplication } from '@/types/cms';
import { UserCheck, Search, ChevronDown, Check, X, Eye, MessageSquare, Percent, AlertCircle, Clock } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-gray-700/50 text-gray-400',
  SUBMITTED: 'bg-blue-400/15 text-blue-400',
  UNDER_REVIEW: 'bg-amber-400/15 text-amber-400',
  INFO_REQUIRED: 'bg-orange-400/15 text-orange-400',
  APPROVED: 'bg-emerald-400/15 text-emerald-400',
  REJECTED: 'bg-rose-400/15 text-rose-400',
  ACTIVE: 'bg-cyan-400/15 text-cyan-400',
  SUSPENDED: 'bg-red-900/30 text-red-400',
};

const CAT_LABELS: Record<string, string> = {
  HAIRSTYLIST: 'Hairstylist', BARBER: 'Barber', MAKEUP_ARTIST: 'Makeup Artist',
  BRIDAL_MAKEUP_ARTIST: 'Bridal Specialist', BEAUTICIAN: 'Beautician', NAIL_ARTIST: 'Nail Artist',
  HAIR_COLOR_SPECIALIST: 'Colour Specialist', SKINCARE_PROFESSIONAL: 'Skincare Pro', GROOMING_SPECIALIST: 'Grooming Expert',
};

export default function FreelancerApplicationsPage() {
  const { freelancerApplications, updateApplicationStatus, setCommissionRate } = useCMS();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedApp, setSelectedApp] = useState<FreelancerApplication | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [commission, setCommission] = useState(20);

  const statuses = ['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'INFO_REQUIRED', 'APPROVED', 'REJECTED', 'ACTIVE', 'SUSPENDED'];

  const filtered = freelancerApplications.filter(a => {
    const matchSearch = a.fullName.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAction = (app: FreelancerApplication, status: FreelancerApplication['status']) => {
    updateApplicationStatus(app.id, status, adminNote, status === 'REJECTED' ? rejectionReason : undefined);
    if (commission !== app.commissionRate) setCommissionRate(app.id, commission);
    setSelectedApp(null);
    setAdminNote('');
    setRejectionReason('');
  };

  const stats = {
    total: freelancerApplications.length,
    pending: freelancerApplications.filter(a => a.status === 'SUBMITTED').length,
    underReview: freelancerApplications.filter(a => a.status === 'UNDER_REVIEW').length,
    approved: freelancerApplications.filter(a => ['APPROVED', 'ACTIVE'].includes(a.status)).length,
    rejected: freelancerApplications.filter(a => a.status === 'REJECTED').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Freelancer Applications</h2>
        <p className="text-xs text-gray-400 mt-1">Review, approve and manage freelancer applications</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Total', value: stats.total, color: 'text-white' },
          { label: 'New', value: stats.pending, color: 'text-blue-400' },
          { label: 'In Review', value: stats.underReview, color: 'text-amber-400' },
          { label: 'Approved', value: stats.approved, color: 'text-emerald-400' },
          { label: 'Rejected', value: stats.rejected, color: 'text-rose-400' },
        ].map((s, i) => (
          <div key={i} className="bg-[#0D1214] border border-[#1A2426] rounded-xl p-3">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-3 bg-[#0D1214] border border-[#1A2426] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-500" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-3 bg-[#0D1214] border border-[#1A2426] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF]">
          {statuses.map(s => <option key={s} value={s}>{s === 'ALL' ? 'All Statuses' : s.replace('_', ' ')}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <UserCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No applications found.</p>
            <p className="text-xs mt-1">Share the freelancer join link to receive applications.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1A2426]">
                  {['Applicant', 'Category', 'City', 'Applied', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-[10px] font-bold text-gray-500 uppercase tracking-widest text-left px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A2426]">
                {filtered.map(app => (
                  <tr key={app.id} className="hover:bg-[#12181A] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={app.profilePhoto || `https://i.pravatar.cc/32?img=${app.id.charCodeAt(0)}`} alt={app.fullName} className="w-8 h-8 rounded-full object-cover shrink-0" />
                        <div>
                          <p className="text-xs font-semibold text-white">{app.fullName}</p>
                          <p className="text-[10px] text-gray-500">{app.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-300">{CAT_LABELS[app.category] || app.category}</td>
                    <td className="px-4 py-3 text-xs text-gray-300">{app.city}</td>
                    <td className="px-4 py-3 text-[10px] text-gray-500">{new Date(app.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_COLORS[app.status] || 'bg-gray-700/50 text-gray-400'}`}>
                        {app.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => { setSelectedApp(app); setCommission(app.commissionRate); }}
                        className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-[#00D2FF] transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#0D1214] border-b border-[#1A2426] p-6 flex items-center justify-between z-10">
              <div>
                <h3 className="text-base font-bold text-white">{selectedApp.fullName}</h3>
                <p className="text-xs text-gray-400">{selectedApp.applicationNumber} · {CAT_LABELS[selectedApp.category]}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_COLORS[selectedApp.status]}`}>{selectedApp.status.replace('_', ' ')}</span>
                <button onClick={() => setSelectedApp(null)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="p-6 space-y-6">
              {/* Info */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                {[
                  { label: 'Email', value: selectedApp.email },
                  { label: 'Phone', value: selectedApp.phone },
                  { label: 'City', value: selectedApp.city },
                  { label: 'Experience', value: selectedApp.experience },
                  { label: 'Expected Pricing', value: selectedApp.expectedPricing },
                  { label: 'Preferred Hours', value: selectedApp.preferredHours },
                ].map(f => (
                  <div key={f.label}>
                    <p className="text-gray-500 mb-0.5">{f.label}</p>
                    <p className="text-white font-medium">{f.value || '—'}</p>
                  </div>
                ))}
              </div>

              {/* Bio */}
              <div>
                <p className="text-xs text-gray-500 mb-1">Bio</p>
                <p className="text-xs text-gray-300 leading-relaxed">{selectedApp.bio}</p>
              </div>

              {/* Skills */}
              {selectedApp.skills.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedApp.skills.map(s => <span key={s} className="text-[10px] bg-[#12181A] border border-[#202E33] text-gray-300 px-2 py-0.5 rounded-full">{s}</span>)}
                  </div>
                </div>
              )}

              {/* Service Locations */}
              {selectedApp.serviceLocations.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">Service Locations</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedApp.serviceLocations.map(l => <span key={l} className="text-[10px] bg-[#0066FF]/15 text-[#00D2FF] px-2 py-0.5 rounded-full">{l}</span>)}
                  </div>
                </div>
              )}

              {/* Portfolio */}
              {selectedApp.portfolioImages.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">Portfolio</p>
                  <div className="grid grid-cols-3 gap-2">
                    {selectedApp.portfolioImages.map((url, i) => <img key={i} src={url} alt={`Freelancer Portfolio Sample ${i + 1}`} className="w-full h-24 object-cover rounded-xl" />)}
                  </div>
                </div>
              )}

              {/* Commission */}
              <div>
                <label className="block text-xs text-gray-500 mb-2 flex items-center gap-1"><Percent className="w-3 h-3" /> Platform Commission Rate</label>
                <div className="flex items-center gap-3">
                  <input type="number" min={5} max={40} value={commission} onChange={e => setCommission(Number(e.target.value))}
                    className="w-24 px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] text-center" />
                  <span className="text-xs text-gray-400">% (freelancer keeps {100 - commission}%)</span>
                </div>
              </div>

              {/* Admin Note */}
              <div>
                <label className="block text-xs text-gray-500 mb-2 flex items-center gap-1"><MessageSquare className="w-3 h-3" /> Admin Note (optional)</label>
                <textarea value={adminNote} onChange={e => setAdminNote(e.target.value)} rows={2} placeholder="Internal note for review..."
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] resize-none placeholder:text-gray-600" />
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <button onClick={() => handleAction(selectedApp, 'UNDER_REVIEW')} className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-400/15 text-amber-400 text-xs font-bold border border-amber-400/20 hover:bg-amber-400/25 transition-all">
                  <Clock className="w-3.5 h-3.5" /> Review
                </button>
                <button onClick={() => handleAction(selectedApp, 'INFO_REQUIRED')} className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-orange-400/15 text-orange-400 text-xs font-bold border border-orange-400/20 hover:bg-orange-400/25 transition-all">
                  <AlertCircle className="w-3.5 h-3.5" /> Need Info
                </button>
                <button onClick={() => handleAction(selectedApp, 'ACTIVE')} className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-400/15 text-emerald-400 text-xs font-bold border border-emerald-400/20 hover:bg-emerald-400/25 transition-all">
                  <Check className="w-3.5 h-3.5" /> Approve & Activate
                </button>
                <button onClick={() => handleAction(selectedApp, 'REJECTED')} className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-rose-400/15 text-rose-400 text-xs font-bold border border-rose-400/20 hover:bg-rose-400/25 transition-all">
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
              {selectedApp.status === 'ACTIVE' && (
                <button onClick={() => handleAction(selectedApp, 'SUSPENDED')} className="w-full py-2.5 rounded-xl bg-red-900/20 text-red-400 text-xs font-bold border border-red-900/30 hover:bg-red-900/30 transition-all">
                  Suspend Freelancer
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
