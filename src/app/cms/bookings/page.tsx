'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { formatCurrencyINR, TIME_SLOTS } from '@/lib/utils';
import { Appointment } from '@/types';
import {
  Calendar, Search, Filter, CheckCircle2, Clock, XCircle,
  AlertCircle, ArrowRight, UserCheck, RefreshCw, Eye, X,
  Download, User, Scissors, CalendarDays, Check
} from 'lucide-react';

const STYLIST_OPTIONS = [
  'Rohit Sharma (Master Artisan)',
  'Vikram Singh (Senior Stylist)',
  'Rahul Sharma (Hair Stylist)',
  'Amit Saxena (Grooming Specialist)',
  'Automatic (Best Available)'
];

export default function CMSBookingsPage() {
  const { appointments, updateAppointmentStatus, extendAppointmentTime, markAppointmentViewed, refreshBookings } = useApp();
  const toast = useToast();
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateQuickFilter, setDateQuickFilter] = useState<'ALL' | 'TODAY' | 'UPCOMING' | 'PAST'>('ALL');
  const [selectedBooking, setSelectedBooking] = useState<Appointment | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Reschedule & Assign States inside modal
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState('');
  const [assignedStaff, setAssignedStaff] = useState('');
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Sync from MongoDB on mount and listen to realtime SSE events
  useEffect(() => {
    refreshBookings?.();

    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/realtime/events');
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload?.type === 'CONNECTED') return;
          refreshBookings?.();
        } catch {}
      };
    } catch {}

    return () => {
      if (eventSource) eventSource.close();
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshBookings?.();
      toast.success('Synced with MongoDB', 'Bookings list is now fully up to date.');
    } catch (e: any) {
      toast.error('Sync Error', 'Could not refresh bookings from server.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const filtered = appointments.filter(a => {
    const matchSearch =
      a.customerName.toLowerCase().includes(search.toLowerCase()) ||
      a.appointmentNumber.toLowerCase().includes(search.toLowerCase()) ||
      a.customerEmail.toLowerCase().includes(search.toLowerCase()) ||
      (a.customerPhone && a.customerPhone.includes(search));
      
    const matchStatus = statusFilter === 'ALL' || a.status === statusFilter;

    let matchDate = true;
    if (dateQuickFilter === 'TODAY') {
      matchDate = a.date === todayStr;
    } else if (dateQuickFilter === 'UPCOMING') {
      matchDate = a.date >= todayStr;
    } else if (dateQuickFilter === 'PAST') {
      matchDate = a.date < todayStr;
    }

    return matchSearch && matchStatus && matchDate;
  });

  const handleStatusChange = async (id: string, newStatus: Appointment['status']) => {
    setIsActionLoading(true);
    try {
      updateAppointmentStatus(id, newStatus);
      await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (selectedBooking && selectedBooking.id === id) {
        setSelectedBooking(prev => prev ? { ...prev, status: newStatus } : null);
      }
      toast.success('Status Updated', `Booking moved to status: ${newStatus}`);
    } catch (err: any) {
      toast.error('Update Failed', err?.message || 'Could not update status');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleInspect = (apt: Appointment) => {
    setSelectedBooking(apt);
    setRescheduleDate(apt.date);
    setRescheduleSlot(apt.timeSlot);
    setAssignedStaff(apt.stylistName || 'Rohit Sharma (Master Artisan)');
    markAppointmentViewed(apt.id);
  };

  const handleExtend = async (id: string, mins: number) => {
    extendAppointmentTime(id, mins);
    if (selectedBooking && selectedBooking.id === id) {
      setSelectedBooking(prev => {
        if (!prev) return null;
        return {
          ...prev,
          extendedMinutes: (prev.extendedMinutes || 0) + mins
        };
      });
    }
    try {
      await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ additionalMinutes: mins })
      });
      toast.success('Time Extended', `Added +${mins} minutes to slot.`);
    } catch {
      // already updated locally
    }
  };

  const handleSaveReschedule = async () => {
    if (!selectedBooking) return;
    setIsActionLoading(true);
    try {
      const res = await fetch(`/api/bookings/${selectedBooking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheduledDate: rescheduleDate,
          timeSlot: rescheduleSlot,
          assignedStaff: assignedStaff
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update schedule');

      setSelectedBooking(prev => prev ? {
        ...prev,
        date: rescheduleDate,
        timeSlot: rescheduleSlot,
        stylistName: assignedStaff
      } : null);

      toast.success('Schedule Updated', `Reservation rescheduled to ${rescheduleDate} at ${rescheduleSlot}`);
    } catch (err: any) {
      toast.error('Reschedule Error', err.message);
    } finally {
      setIsActionLoading(false);
    }
  };

  const exportCSV = () => {
    if (filtered.length === 0) {
      toast.error('No Data', 'No appointments match current filters to export.');
      return;
    }
    const headers = ['Booking ID', 'Customer Name', 'Email', 'Phone', 'Date', 'Time Slot', 'Services', 'Total Amount', 'Payment Method', 'Payment Status', 'Booking Status', 'Assigned Staff'];
    const rows = filtered.map(a => [
      a.appointmentNumber,
      `"${a.customerName.replace(/"/g, '""')}"`,
      a.customerEmail,
      a.customerPhone || '',
      a.date,
      a.timeSlot,
      `"${a.services.map(s => s.name).join(' + ').replace(/"/g, '""')}"`,
      a.totalAmount,
      a.paymentMethod,
      a.paymentStatus,
      a.status,
      `"${(a.stylistName || 'Rohit Sharma').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `RohitRoyal_Bookings_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Export Ready', `Exported ${filtered.length} booking records.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-serif font-black text-white light:text-slate-900">Booking Operations & Concierge</h1>
          <p className="text-xs text-gray-400 light:text-slate-600 mt-1">Real-time MongoDB booking records, operational status progression, and slot management</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-2 rounded-xl bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 hover:border-emerald-500 text-gray-200 light:text-slate-800 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            title="Refresh bookings live from MongoDB"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync MongoDB'}</span>
          </button>
          <button
            onClick={exportCSV}
            className="px-3.5 py-2 rounded-xl bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 hover:border-amber-500 text-gray-200 light:text-slate-800 text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-amber-500" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Date Quick Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'ALL', label: `All Bookings (${appointments.length})` },
          { key: 'TODAY', label: `Today's Schedule (${appointments.filter(a => a.date === todayStr).length})` },
          { key: 'UPCOMING', label: `Upcoming Slots (${appointments.filter(a => a.date >= todayStr).length})` },
          { key: 'PAST', label: `Past Sessions (${appointments.filter(a => a.date < todayStr).length})` }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setDateQuickFilter(tab.key as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              dateQuickFilter === tab.key
                ? 'bg-[#C2185B] text-white shadow-md'
                : 'bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-300 text-gray-400 light:text-slate-700 hover:text-white light:hover:text-black shadow-sm'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-500 light:text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by client name, mobile, email or reference ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-300 rounded-xl text-xs text-white light:text-slate-900 placeholder-gray-500 light:placeholder-slate-400 focus:outline-none focus:border-[#C2185B] shadow-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-300 rounded-xl text-xs text-white light:text-slate-900 focus:outline-none focus:border-[#C2185B] shadow-sm"
        >
          <option value="ALL">All Statuses ({filtered.length})</option>
          <option value="PENDING">Pending Approval</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CHECKED_IN">Checked In</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Bookings Table */}
      <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs min-w-[800px]">
            <thead>
              <tr className="border-b border-[#1A2426] light:border-slate-200 text-gray-500 light:text-slate-600 bg-[#0A0E10] light:bg-slate-100 font-semibold uppercase text-[10px] tracking-wider">
                <th className="p-4">Reference</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date & Slot</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Time Extension</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Concierge Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#162022] light:divide-slate-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-500 light:text-slate-500">
                    No bookings found matching current filters.
                  </td>
                </tr>
              ) : (
                filtered.map(apt => (
                  <tr key={apt.id} className="hover:bg-[#12181A] light:hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-[#E0F2FE] light:text-[#C2185B]">
                      {apt.appointmentNumber}
                      {!apt.isViewedByAdmin && apt.status === 'PENDING' && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-rose-500/20 light:bg-rose-100 text-rose-400 light:text-rose-700 text-[9px] font-extrabold uppercase animate-pulse">
                          New
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-white light:text-slate-900">{apt.customerName}</p>
                      <p className="text-[10px] text-gray-400 light:text-slate-500">{apt.customerPhone || apt.customerEmail}</p>
                    </td>
                    <td className="p-4 text-gray-300 light:text-slate-700">
                      <span className="font-medium text-white light:text-slate-900">{apt.date}</span>
                      <span className="block text-[11px] text-amber-400 light:text-amber-700 font-mono">{apt.timeSlot}</span>
                    </td>
                    <td className="p-4">
                      {apt.paymentMethod === 'ONLINE_RAZORPAY' ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-400/15 light:bg-emerald-100 text-emerald-400 light:text-emerald-800 font-bold text-[10px]">
                          100% Paid (Razorpay)
                        </span>
                      ) : (
                        <div>
                          <span className="px-2 py-0.5 rounded-full bg-amber-400/15 light:bg-amber-100 text-amber-400 light:text-amber-800 font-bold text-[10px]">
                            Pay After Service
                          </span>
                          <p className="text-[10px] text-gray-400 light:text-slate-500 mt-0.5">Collect: ₹{apt.totalAmount}</p>
                        </div>
                      )}
                    </td>
                    <td className="p-4 font-bold text-white light:text-slate-900">
                      {formatCurrencyINR(apt.totalAmount)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleExtend(apt.id, 15)}
                          className="px-2 py-1 rounded bg-[#1A2426] hover:bg-[#C2185B] hover:text-white text-gray-300 text-[10px] font-bold transition-colors"
                          title="Extend appointment by 15 mins"
                        >
                          +15m
                        </button>
                        <button
                          onClick={() => handleExtend(apt.id, 30)}
                          className="px-2 py-1 rounded bg-[#1A2426] hover:bg-[#C2185B] hover:text-white text-gray-300 text-[10px] font-bold transition-colors"
                          title="Extend appointment by 30 mins"
                        >
                          +30m
                        </button>
                        {apt.extendedMinutes ? (
                          <span className="text-[10px] font-bold text-sky-400">+{apt.extendedMinutes}m</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        apt.status === 'CONFIRMED' ? 'bg-blue-400/15 text-blue-400' :
                        apt.status === 'CHECKED_IN' ? 'bg-purple-400/15 text-purple-400' :
                        apt.status === 'IN_PROGRESS' ? 'bg-indigo-400/15 text-indigo-400' :
                        apt.status === 'COMPLETED' ? 'bg-emerald-400/15 text-emerald-400' :
                        apt.status === 'PENDING' ? 'bg-amber-400/15 text-amber-400' : 'bg-rose-400/15 text-rose-400'
                      }`}>
                        {apt.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-1.5">
                      <button
                        onClick={() => handleInspect(apt)}
                        className="px-2.5 py-1 rounded-lg bg-[#162024] hover:bg-[#202E33] text-gray-300 text-xs font-semibold"
                      >
                        Inspect
                      </button>
                      {apt.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(apt.id, 'CONFIRMED')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-xs font-semibold"
                            title="Accept and confirm booking"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleStatusChange(apt.id, 'REJECTED')}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 text-xs font-semibold"
                            title="Reject booking"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {apt.status === 'CONFIRMED' && (
                        <button
                          onClick={() => handleStatusChange(apt.id, 'CHECKED_IN')}
                          className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 text-xs font-semibold"
                        >
                          Check In
                        </button>
                      )}
                      {apt.status === 'CHECKED_IN' && (
                        <button
                          onClick={() => handleStatusChange(apt.id, 'IN_PROGRESS')}
                          className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 text-xs font-semibold"
                        >
                          Start
                        </button>
                      )}
                      {apt.status === 'IN_PROGRESS' && (
                        <button
                          onClick={() => handleStatusChange(apt.id, 'COMPLETED')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-xs font-semibold"
                        >
                          Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect & Manage Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#1A2426]">
              <div>
                <h3 className="text-base font-bold text-white">Booking #{selectedBooking.appointmentNumber}</h3>
                <p className="text-xs text-gray-400">Recorded: {new Date(selectedBooking.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Customer Info Box */}
              <div className="grid grid-cols-2 gap-3 bg-[#12181A] p-3.5 rounded-xl">
                <div>
                  <span className="text-gray-500 block">Customer</span>
                  <span className="font-bold text-white">{selectedBooking.customerName}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Contact Phone</span>
                  <span className="text-white font-mono">{selectedBooking.customerPhone}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Email Address</span>
                  <span className="text-white truncate block">{selectedBooking.customerEmail}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Payment Mode</span>
                  <span className="text-emerald-400 font-semibold">{selectedBooking.paymentMethod}</span>
                </div>
              </div>

              {/* Services List */}
              <div>
                <span className="text-gray-400 font-semibold block mb-1.5">Reserved Services</span>
                <div className="space-y-1">
                  {selectedBooking.services.map((s, idx) => (
                    <div key={idx} className="flex justify-between bg-[#12181A] p-2.5 rounded-lg border border-white/5">
                      <span className="text-white">{s.name} ({s.durationMinutes} min)</span>
                      <span className="font-bold text-white">{formatCurrencyINR(s.price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Settlement */}
              <div className="flex justify-between items-center bg-[#162024] p-3 rounded-xl border border-white/5">
                <div>
                  <span className="font-semibold text-gray-300 block">Total Investment</span>
                  <span className="text-[11px] text-gray-400">
                    Payment Status: <strong className="text-white font-mono">{selectedBooking.paymentStatus}</strong>
                  </span>
                </div>
                <span className="text-base font-bold text-emerald-400">{formatCurrencyINR(selectedBooking.totalAmount)}</span>
              </div>

              {/* Assign Stylist & Reschedule Section */}
              <div className="bg-[#12181A] p-3.5 rounded-xl border border-[#1A2426] space-y-3">
                <span className="font-bold text-white text-xs flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-amber-500" />
                  Stylist Assignment & Slot Rescheduling
                </span>

                <div className="space-y-2">
                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1">Assigned Artisan</label>
                    <select
                      value={assignedStaff}
                      onChange={e => setAssignedStaff(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0A0E10] border border-[#1A2426] rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                    >
                      {STYLIST_OPTIONS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-gray-400 block mb-1">Appointment Date</label>
                      <input
                        type="date"
                        value={rescheduleDate}
                        onChange={e => setRescheduleDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-[#0A0E10] border border-[#1A2426] rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-400 block mb-1">Time Slot</label>
                      <select
                        value={rescheduleSlot}
                        onChange={e => setRescheduleSlot(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-[#0A0E10] border border-[#1A2426] rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                      >
                        {TIME_SLOTS.map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isActionLoading}
                    onClick={handleSaveReschedule}
                    className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-bold text-xs rounded-lg transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Schedule & Staff Assignment</span>
                  </button>
                </div>
              </div>

              {/* Timing Adjustment Controls */}
              <div className="bg-[#12181A] p-3.5 rounded-xl border border-[#1A2426] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#E0F2FE]" />
                    In-Salon Time Extension
                  </span>
                  <span className="text-amber-400 font-mono text-[11px] font-bold">
                    Slot: {selectedBooking.timeSlot} {selectedBooking.extendedMinutes ? `(+${selectedBooking.extendedMinutes}m)` : ''}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {[15, 30, 45, 60].map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleExtend(selectedBooking.id, m)}
                      className="flex-1 py-1.5 px-2 bg-[#1A2426] hover:bg-[#C2185B] hover:text-white text-gray-200 text-xs font-bold rounded-lg transition-colors border border-white/5"
                    >
                      +{m}m
                    </button>
                  ))}
                </div>
              </div>

              {/* Lifecycle Advance Buttons */}
              <div className="pt-2 flex flex-wrap gap-2">
                {selectedBooking.status === 'PENDING' ? (
                  <>
                    <button
                      disabled={isActionLoading}
                      onClick={() => handleStatusChange(selectedBooking.id, 'CONFIRMED')}
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                    >
                      Accept & Confirm
                    </button>
                    <button
                      disabled={isActionLoading}
                      onClick={() => handleStatusChange(selectedBooking.id, 'REJECTED')}
                      className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                    >
                      Reject Request
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      disabled={isActionLoading}
                      onClick={() => handleStatusChange(selectedBooking.id, 'CONFIRMED')}
                      className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                    >
                      Confirm
                    </button>
                    <button
                      disabled={isActionLoading}
                      onClick={() => handleStatusChange(selectedBooking.id, 'CHECKED_IN')}
                      className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                    >
                      Check In
                    </button>
                    <button
                      disabled={isActionLoading}
                      onClick={() => handleStatusChange(selectedBooking.id, 'IN_PROGRESS')}
                      className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
                    >
                      In Progress
                    </button>
                    <button
                      disabled={isActionLoading}
                      onClick={() => handleStatusChange(selectedBooking.id, 'COMPLETED')}
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                    >
                      Complete
                    </button>
                    <button
                      disabled={isActionLoading}
                      onClick={() => handleStatusChange(selectedBooking.id, 'CANCELLED')}
                      className="px-4 py-2.5 rounded-xl bg-rose-600/20 text-rose-400 hover:bg-rose-600/30 font-bold text-xs"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
