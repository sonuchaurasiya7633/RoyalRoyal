'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, 
  User, Scissors, Plus, CheckCircle2, AlertCircle, Filter, RefreshCw
} from 'lucide-react';
import { OPERATIONAL_TIME_SLOTS } from '@/lib/bookingEngine';
import { formatCurrencyINR } from '@/lib/utils';
import { Appointment } from '@/types';

export default function CMSCalendarPage() {
  const { appointments, updateAppointmentStatus, refreshBookings } = useApp();
  const toast = useToast();

  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [stylistFilter, setStylistFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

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
      toast.success('Calendar Refreshed', 'Appointments synchronized with MongoDB.');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Map live appointments for selected date
  const dateAppointments = appointments.filter(a => a.date === selectedDate);

  const filteredAppointments = dateAppointments.filter(a => {
    if (stylistFilter === 'ALL') return true;
    const stylist = a.stylistName || 'Rohit Sharma (Master Artisan)';
    return stylist.toLowerCase().includes(stylistFilter.toLowerCase());
  });

  const handleStatusChange = async (aptId: string, newStatus: Appointment['status']) => {
    setUpdatingId(aptId);
    try {
      updateAppointmentStatus(aptId, newStatus);
      await fetch(`/api/bookings/${aptId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      toast.success('Calendar Updated', `Appointment marked ${newStatus}`);
    } catch {
      toast.error('Update Failed', 'Could not update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: Appointment['status']) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      case 'CHECKED_IN':
        return 'bg-purple-500/15 text-purple-400 border-purple-500/30';
      case 'IN_PROGRESS':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'COMPLETED':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'CANCELLED':
      case 'REJECTED':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      default:
        return 'bg-neutral-800 text-neutral-400 border-neutral-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-amber-500" /> Operational Chair Calendar
          </h1>
          <p className="text-neutral-500 text-sm mt-1">
            Real-time visual schedule, stylist assignments, and in-salon chair turnover
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-semibold text-neutral-900 dark:text-white hover:border-amber-500 flex items-center gap-1.5 transition-all disabled:opacity-50"
            title="Sync appointments with MongoDB"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-500 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync MongoDB'}</span>
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3.5 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
          />

          <select
            value={stylistFilter}
            onChange={(e) => setStylistFilter(e.target.value)}
            className="px-3.5 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Stylists ({dateAppointments.length} bookings)</option>
            <option value="Rohit Sharma">Rohit Sharma (Master Artisan)</option>
            <option value="Vikram Singh">Vikram Singh</option>
            <option value="Rahul Sharma">Rahul Sharma</option>
            <option value="Amit Saxena">Amit Saxena</option>
          </select>
        </div>
      </div>

      {/* Timeline Schedule Grid */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 sm:p-6 shadow-sm overflow-x-auto w-full">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-100 dark:border-neutral-800">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Schedule for {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <span className="text-xs font-mono font-bold text-amber-500">
            {filteredAppointments.length} Active Slots Reserved
          </span>
        </div>

        <div className="space-y-3">
          {OPERATIONAL_TIME_SLOTS.map((slot) => {
            const booked = filteredAppointments.filter(a => a.timeSlot === slot);

            return (
              <div
                key={slot}
                className="flex flex-col sm:flex-row sm:items-center gap-4 py-3 border-b border-neutral-100 dark:border-neutral-800/60 last:border-b-0"
              >
                {/* Time Column */}
                <div className="w-24 shrink-0 font-mono text-xs font-bold text-neutral-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>{slot}</span>
                </div>

                {/* Slots / Bookings */}
                <div className="flex-1 flex flex-wrap gap-3">
                  {booked.length > 0 ? (
                    booked.map((b) => (
                      <div
                        key={b.id}
                        className={`px-4 py-2.5 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm min-w-[280px] max-w-md ${getStatusBadge(b.status)}`}
                      >
                        <div>
                          <div className="font-bold flex items-center gap-2">
                            <span>{b.customerName}</span>
                            <span className="font-mono text-[10px] opacity-75">{b.appointmentNumber}</span>
                          </div>
                          <div className="text-[11px] opacity-80 mt-0.5">
                            {b.services.map(s => s.name).join(' + ')} • <span className="font-semibold">{b.stylistName || 'Rohit Sharma'}</span>
                          </div>
                          <div className="text-[10px] opacity-75 font-mono mt-0.5">
                            {formatCurrencyINR(b.totalAmount)} • {b.paymentMethod === 'ONLINE_RAZORPAY' ? 'Paid Online' : 'Pay at Desk'}
                          </div>
                        </div>

                        {/* Fast Status Action Pill */}
                        <div className="flex items-center gap-1.5 self-end sm:self-center">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-black/40">
                            {b.status}
                          </span>
                          {b.status === 'PENDING' && (
                            <>
                              <button
                                disabled={updatingId === b.id}
                                onClick={() => handleStatusChange(b.id, 'CONFIRMED')}
                                className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold transition-all"
                              >
                                Accept
                              </button>
                              <button
                                disabled={updatingId === b.id}
                                onClick={() => handleStatusChange(b.id, 'REJECTED')}
                                className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold transition-all"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {b.status === 'CONFIRMED' && (
                            <button
                              disabled={updatingId === b.id}
                              onClick={() => handleStatusChange(b.id, 'CHECKED_IN')}
                              className="px-2 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold transition-all"
                            >
                              Check In
                            </button>
                          )}
                          {b.status === 'CHECKED_IN' && (
                            <button
                              disabled={updatingId === b.id}
                              onClick={() => handleStatusChange(b.id, 'IN_PROGRESS')}
                              className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold transition-all"
                            >
                              Start
                            </button>
                          )}
                          {b.status === 'IN_PROGRESS' && (
                            <button
                              disabled={updatingId === b.id}
                              onClick={() => handleStatusChange(b.id, 'COMPLETED')}
                              className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold transition-all"
                            >
                              Finish
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-neutral-400 dark:text-neutral-600 italic py-1 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500/40"></span> Chair Available
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
