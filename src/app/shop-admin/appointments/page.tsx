'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { formatCurrencyINR } from '@/lib/utils';
import {
  Calendar, Clock, Check, XCircle, CheckCircle2, Search,
  Filter, Phone, Mail, User, AlertCircle, FileText, RefreshCw
} from 'lucide-react';

export default function ShopAdminAppointmentsPage() {
  const { salons, appointments, updateAppointmentStatus, refreshBookings } = useApp();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const mySalon = salons[0];
  const salonAppointments = appointments.filter(a => !a.salonId || a.salonId === mySalon?.id || a.salonId === 'salon-cp-1' || a.salonId === 'salon-1');

  useEffect(() => {
    refreshBookings?.();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshBookings?.();
    } finally {
      setIsRefreshing(false);
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  let filtered = salonAppointments;

  if (filterStatus !== 'ALL') {
    filtered = filtered.filter(a => a.status === filterStatus);
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(a =>
      a.appointmentNumber.toLowerCase().includes(q) ||
      a.customerName.toLowerCase().includes(q) ||
      a.customerPhone.toLowerCase().includes(q)
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">Branch Calendar & Scheduling</span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Appointment Master Operations</h1>
          <p className="text-xs text-gray-400 mt-1">Manage real-time customer bookings, accept requests, prevent double booking, and track services completed.</p>
        </div>

        <div className="flex items-center gap-2 bg-[#12181A] px-3.5 py-2 rounded-xl border border-[#202E33] text-xs">
          <span className="text-gray-400">Total Bookings:</span>
          <strong className="text-emerald-400 font-bold">{salonAppointments.length}</strong>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#12181A] border border-[#202E33] p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by customer name, phone, or RR ref..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED'].map(tab => (
            <button
              key={tab}
              onClick={() => setFilterStatus(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterStatus === tab
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/40'
                  : 'bg-[#0B0F10] border border-[#202E33] text-gray-400 hover:text-white'
              }`}
            >
              {tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments Grid */}
      {filtered.length === 0 ? (
        <div className="bg-[#12181A] border border-[#202E33] rounded-2xl p-12 text-center text-xs text-gray-400 space-y-2">
          <Calendar className="w-8 h-8 text-gray-600 mx-auto mb-2" />
          <p className="font-semibold text-white">No appointments found matching current filters</p>
          <p className="text-gray-500">New customer bookings will appear here instantly with sound/visual alerts.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(apt => (
            <div
              key={apt.id}
              className="bg-[#12181A] border border-[#202E33] hover:border-emerald-500/40 rounded-2xl p-6 space-y-4 transition-all shadow-lg"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C262A] pb-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono font-bold text-[#D4AF37]">{apt.appointmentNumber}</span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold ${
                      apt.status === 'CONFIRMED' ? 'bg-emerald-950 border-emerald-500 text-emerald-300' :
                      apt.status === 'PENDING' ? 'bg-amber-950 border-[#D4AF37] text-[#D4AF37]' :
                      apt.status === 'COMPLETED' ? 'bg-blue-950 border-blue-500 text-blue-300' :
                      'bg-rose-950 border-rose-500 text-rose-300'
                    }`}>
                      {apt.status}
                    </span>
                  </div>
                  <h3 className="text-base font-serif font-bold text-white mt-1">
                    Client: {apt.customerName}
                  </h3>
                  <div className="text-xs text-gray-400 flex flex-wrap items-center gap-3 mt-1">
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-emerald-400" /> {apt.customerPhone}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-gray-500" /> {apt.customerEmail}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg font-bold text-[#D4AF37]">{formatCurrencyINR(apt.totalAmount)}</div>
                  <span className="text-[11px] text-gray-400 block font-medium">
                    {apt.paymentMethod === 'ONLINE_RAZORPAY' ? 'Razorpay Gateway' : 'Pay at Desk'} • {apt.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Schedule and Services Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#0B0F10] p-4 rounded-xl border border-[#1C262A] space-y-2">
                  <span className="text-gray-500 uppercase text-[10px] font-bold tracking-wider block">Reserved Schedule</span>
                  <div className="flex items-center gap-2 text-white font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{apt.date}</span>
                    <span className="text-gray-500">at</span>
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">{apt.timeSlot}</span>
                  </div>
                  {apt.specialNotes && (
                    <p className="text-[11px] text-gray-400 pt-1 border-t border-[#1C262A]">
                      <strong className="text-gray-300">Stylist Instructions:</strong> {apt.specialNotes}
                    </p>
                  )}
                </div>

                <div className="bg-[#0B0F10] p-4 rounded-xl border border-[#1C262A] space-y-2">
                  <span className="text-gray-500 uppercase text-[10px] font-bold tracking-wider block">Booked Treatments ({apt.services.length})</span>
                  <div className="space-y-1">
                    {apt.services.map((s, idx) => (
                      <div key={idx} className="flex justify-between text-gray-300">
                        <span>{s.name} <span className="text-gray-500">({s.durationMinutes}m)</span></span>
                        <span className="text-[#D4AF37] font-semibold">{formatCurrencyINR(s.price)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-[#1C262A] flex flex-wrap items-center justify-end gap-3">
                {apt.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => updateAppointmentStatus(apt.id, 'CONFIRMED')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm & Lock Chair</span>
                    </button>
                    <button
                      onClick={() => updateAppointmentStatus(apt.id, 'REJECTED')}
                      className="px-4 py-2 bg-rose-950/70 border border-rose-600 text-rose-300 text-xs font-semibold rounded-xl hover:bg-rose-900 transition-all flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Decline Request</span>
                    </button>
                  </>
                )}

                {apt.status === 'CONFIRMED' && (
                  <button
                    onClick={() => updateAppointmentStatus(apt.id, 'COMPLETED')}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Service Completed</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
