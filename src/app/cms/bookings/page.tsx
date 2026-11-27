'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { formatCurrencyINR } from '@/lib/utils';
import { Appointment } from '@/types';
import {
  Calendar, Search, Filter, CheckCircle2, Clock, XCircle,
  AlertCircle, ArrowRight, UserCheck, RefreshCw, Eye, X
} from 'lucide-react';

export default function CMSBookingsPage() {
  const { appointments, updateAppointmentStatus, extendAppointmentTime, markAppointmentViewed } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedBooking, setSelectedBooking] = useState<Appointment | null>(null);
  const [extendingId, setExtendingId] = useState<string | null>(null);
  const [customMinutes, setCustomMinutes] = useState<number>(15);

  const filtered = appointments.filter(a => {
    const matchSearch =
      a.customerName.toLowerCase().includes(search.toLowerCase()) ||
      a.appointmentNumber.toLowerCase().includes(search.toLowerCase()) ||
      a.customerEmail.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleStatusChange = (id: string, newStatus: Appointment['status']) => {
    updateAppointmentStatus(id, newStatus);
    if (selectedBooking && selectedBooking.id === id) {
      setSelectedBooking(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const handleInspect = (apt: Appointment) => {
    setSelectedBooking(apt);
    markAppointmentViewed(apt.id);
  };

  const handleExtend = (id: string, mins: number) => {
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
    setExtendingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-serif font-black text-white">Booking Operations</h1>
          <p className="text-xs text-gray-400 mt-1">Review reservations, manage slot conflicts, and advance booking states</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by client name, email or reference ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#0D1214] border border-[#1A2426] rounded-xl text-xs text-white focus:outline-none focus:border-[#0066FF]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 bg-[#0D1214] border border-[#1A2426] rounded-xl text-xs text-white focus:outline-none focus:border-[#0066FF]"
        >
          <option value="ALL">All Statuses ({appointments.length})</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Bookings Table */}
      <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1A2426] text-gray-500 bg-[#0A0E10]">
                <th className="p-4">Reference</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date & Slot</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Time Extension</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#162022]">
              {filtered.map(apt => (
                <tr key={apt.id} className="hover:bg-[#12181A] transition-colors">
                  <td className="p-4 font-mono font-bold text-[#00D2FF]">
                    {apt.appointmentNumber}
                    {!apt.isViewedByAdmin && apt.status === 'PENDING' && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[9px] font-extrabold uppercase animate-pulse">
                        New
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <p className="font-semibold text-white">{apt.customerName}</p>
                    <p className="text-[10px] text-gray-400">{apt.customerPhone || apt.customerEmail}</p>
                  </td>
                  <td className="p-4 text-gray-300">
                    <span className="font-medium text-white">{apt.date}</span>
                    <span className="block text-[11px] text-[#00D2FF] font-mono">{apt.timeSlot}</span>
                  </td>
                  <td className="p-4">
                    {apt.paymentMethod === 'TOKEN_ADVANCE' ? (
                      <div>
                        <span className="px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-400 font-bold text-[10px]">
                          Token Paid (₹{apt.tokenAmount || 200})
                        </span>
                        <p className="text-[10px] text-gray-400 mt-0.5">Bal: ₹{apt.balanceDue || Math.max(0, apt.totalAmount - (apt.tokenAmount || 200))}</p>
                      </div>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-400/15 text-emerald-400 font-bold text-[10px]">
                        Full Paid (Razorpay)
                      </span>
                    )}
                  </td>
                  <td className="p-4 font-bold text-white">
                    {formatCurrencyINR(apt.totalAmount)}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleExtend(apt.id, 15)}
                        className="px-2 py-1 rounded bg-[#1A2426] hover:bg-[#0066FF] hover:text-white text-gray-300 text-[10px] font-bold transition-colors"
                        title="Extend appointment by 15 mins"
                      >
                        +15m
                      </button>
                      <button
                        onClick={() => handleExtend(apt.id, 30)}
                        className="px-2 py-1 rounded bg-[#1A2426] hover:bg-[#0066FF] hover:text-white text-gray-300 text-[10px] font-bold transition-colors"
                        title="Extend appointment by 30 mins"
                      >
                        +30m
                      </button>
                      {apt.extendedMinutes ? (
                        <span className="text-[10px] font-bold text-sky-400">+{apt.extendedMinutes}m total</span>
                      ) : null}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      apt.status === 'CONFIRMED' ? 'bg-blue-400/15 text-blue-400' :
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
                      <button
                        onClick={() => handleStatusChange(apt.id, 'CONFIRMED')}
                        className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 text-xs font-semibold"
                      >
                        Confirm
                      </button>
                    )}
                    {apt.status === 'CONFIRMED' && (
                      <button
                        onClick={() => handleStatusChange(apt.id, 'COMPLETED')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-xs font-semibold"
                      >
                        Complete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#1A2426]">
              <div>
                <h3 className="text-base font-bold text-white">Booking #{selectedBooking.appointmentNumber}</h3>
                <p className="text-xs text-gray-400">Created: {new Date(selectedBooking.createdAt).toLocaleDateString('en-IN')}</p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-[#12181A] p-3.5 rounded-xl">
                <div>
                  <span className="text-gray-500 block">Customer</span>
                  <span className="font-bold text-white">{selectedBooking.customerName}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Contact</span>
                  <span className="text-white">{selectedBooking.customerPhone}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Date & Time</span>
                  <span className="text-white font-medium">{selectedBooking.date} at {selectedBooking.timeSlot}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Payment Mode</span>
                  <span className="text-[#00D2FF] font-semibold">{selectedBooking.paymentMethod}</span>
                </div>
              </div>

              <div>
                <span className="text-gray-500 block mb-1">Services Booked</span>
                <div className="space-y-1">
                  {selectedBooking.services.map((s, idx) => (
                    <div key={idx} className="flex justify-between bg-[#12181A] p-2 rounded-lg">
                      <span className="text-white">{s.name} ({s.durationMinutes} min)</span>
                      <span className="font-bold text-white">{formatCurrencyINR(s.price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center bg-[#162024] p-3 rounded-xl">
                <div>
                  <span className="font-semibold text-gray-300 block">Total Investment:</span>
                  <span className="text-[11px] text-gray-400">
                    {selectedBooking.paymentMethod === 'TOKEN_ADVANCE'
                      ? `Advance Token: ₹${selectedBooking.tokenAmount || 200} | Balance: ₹${selectedBooking.balanceDue || Math.max(0, selectedBooking.totalAmount - (selectedBooking.tokenAmount || 200))}`
                      : '100% Online Razorpay Paid'}
                  </span>
                </div>
                <span className="text-base font-bold text-emerald-400">{formatCurrencyINR(selectedBooking.totalAmount)}</span>
              </div>

              {/* Timing Adjustment Controls (Requirement 7) */}
              <div className="bg-[#12181A] p-3.5 rounded-xl border border-[#1A2426] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#00D2FF]" />
                    CMS Timing Permission (Increase Slot Time)
                  </span>
                  <span className="text-[#00D2FF] font-mono text-[11px] font-bold">
                    Slot: {selectedBooking.timeSlot} {selectedBooking.extendedMinutes ? `(+${selectedBooking.extendedMinutes}m)` : ''}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Extend service duration if client needs extra time. This instantly notifies the client and updates their live tracking.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleExtend(selectedBooking.id, 15)}
                    className="flex-1 py-1.5 px-2 bg-[#1A2426] hover:bg-[#0066FF] hover:text-white text-gray-200 text-xs font-bold rounded-lg transition-colors border border-white/5"
                  >
                    +15 Mins
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtend(selectedBooking.id, 30)}
                    className="flex-1 py-1.5 px-2 bg-[#1A2426] hover:bg-[#0066FF] hover:text-white text-gray-200 text-xs font-bold rounded-lg transition-colors border border-white/5"
                  >
                    +30 Mins
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtend(selectedBooking.id, 45)}
                    className="flex-1 py-1.5 px-2 bg-[#1A2426] hover:bg-[#0066FF] hover:text-white text-gray-200 text-xs font-bold rounded-lg transition-colors border border-white/5"
                  >
                    +45 Mins
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtend(selectedBooking.id, 60)}
                    className="flex-1 py-1.5 px-2 bg-[#1A2426] hover:bg-[#0066FF] hover:text-white text-gray-200 text-xs font-bold rounded-lg transition-colors border border-white/5"
                  >
                    +60 Mins
                  </button>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  onClick={() => handleStatusChange(selectedBooking.id, 'CONFIRMED')}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                >
                  Mark Confirmed
                </button>
                <button
                  onClick={() => handleStatusChange(selectedBooking.id, 'COMPLETED')}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  Mark Completed
                </button>
                <button
                  onClick={() => handleStatusChange(selectedBooking.id, 'CANCELLED')}
                  className="px-4 py-2.5 rounded-xl bg-rose-600/20 text-rose-400 hover:bg-rose-600/30 font-bold text-xs"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
