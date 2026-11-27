'use client';

import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, 
  User, Scissors, Plus, CheckCircle2, AlertCircle, Filter
} from 'lucide-react';
import { OPERATIONAL_TIME_SLOTS } from '@/lib/bookingEngine';

interface CalendarAppointment {
  id: string;
  customerName: string;
  service: string;
  stylist: string;
  time: string;
  date: string;
  status: 'CONFIRMED' | 'IN_SERVICE' | 'CHECKED_IN' | 'COMPLETED' | 'PENDING';
}

export default function CMSCalendarPage() {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');
  const [stylistFilter, setStylistFilter] = useState('ALL');

  const appointments: CalendarAppointment[] = [
    { id: 'BK-1001', customerName: 'Amit Verma', service: 'Royal Fade Haircut', stylist: 'Rohit Sharma', time: '10:00 AM', date: selectedDate, status: 'CONFIRMED' },
    { id: 'BK-1002', customerName: 'Rajesh Kumar', service: 'Signature Beard Sculpting', stylist: 'Vikram Singh', time: '11:30 AM', date: selectedDate, status: 'CHECKED_IN' },
    { id: 'BK-1003', customerName: 'Sunil Mehta', service: 'Executive Hair Wash & Spa', stylist: 'Rahul Sharma', time: '02:00 PM', date: selectedDate, status: 'IN_SERVICE' },
    { id: 'BK-1004', customerName: 'Kunal Kapoor', service: 'Charcoal Facial & Shave', stylist: 'Rohit Sharma', time: '04:30 PM', date: selectedDate, status: 'CONFIRMED' },
  ];

  const filteredAppointments = appointments.filter(a => 
    stylistFilter === 'ALL' || a.stylist === stylistFilter
  );

  const getStatusBadge = (status: CalendarAppointment['status']) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'CHECKED_IN':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'IN_SERVICE':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'COMPLETED':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      default:
        return 'bg-neutral-800 text-neutral-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-amber-500" /> Operational Appointment Calendar
          </h1>
          <p className="text-neutral-500 text-sm mt-1">
            Real-time visual chair schedule, stylist allocations, and in-service progress
          </p>
        </div>

        <div className="flex items-center gap-3">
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
            <option value="ALL">All Stylists</option>
            <option value="Rohit Sharma">Rohit Sharma (Master Artisan)</option>
            <option value="Vikram Singh">Vikram Singh</option>
            <option value="Rahul Sharma">Rahul Sharma</option>
          </select>
        </div>
      </div>

      {/* Timeline Schedule Grid */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-sm">
        <div className="space-y-3">
          {OPERATIONAL_TIME_SLOTS.map((slot) => {
            const booked = filteredAppointments.filter(a => a.time === slot);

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
                        className={`px-4 py-2.5 rounded-xl border text-xs flex items-center gap-3 shadow-sm ${getStatusBadge(b.status)}`}
                      >
                        <div>
                          <div className="font-bold flex items-center gap-2">
                            <span>{b.customerName}</span>
                            <span className="font-mono text-[10px] opacity-75">{b.id}</span>
                          </div>
                          <div className="text-[11px] opacity-80 mt-0.5">
                            {b.service} • <span className="font-semibold">{b.stylist}</span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-black/40">
                          {b.status.replace('_', ' ')}
                        </span>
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
