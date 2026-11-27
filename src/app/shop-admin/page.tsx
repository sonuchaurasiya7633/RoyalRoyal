'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { formatCurrencyINR } from '@/lib/utils';
import { SalonService } from '@/types';
import {
  Store, Calendar, Clock, CheckCircle2, XCircle, AlertCircle,
  Plus, Edit, Trash2, MessageSquare, DollarSign, Users,
  Settings, ChevronRight, Check, ShieldAlert, Sparkles
} from 'lucide-react';

export default function ShopAdminDashboard() {
  const {
    currentUser, salons, services, appointments, complaints,
    updateSalon, addService, updateService, deleteService,
    updateAppointmentStatus, respondToComplaint, escalateComplaint, resolveComplaint
  } = useApp();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'APPOINTMENTS' | 'SERVICES' | 'SALON_PROFILE' | 'COMPLAINTS'>('OVERVIEW');

  // Current Shop Admin's Salon
  const mySalon = salons[0]; // Primary assigned salon for shop admin
  const salonAppointments = appointments.filter(a => a.salonId === mySalon?.id);
  const salonServices = services.filter(s => s.salonId === mySalon?.id);
  const salonComplaints = complaints.filter(c => c.salonId === mySalon?.id);

  // Stats calculation
  const totalBookings = salonAppointments.length;
  const confirmedBookings = salonAppointments.filter(a => a.status === 'CONFIRMED').length;
  const pendingBookings = salonAppointments.filter(a => a.status === 'PENDING').length;
  const completedBookings = salonAppointments.filter(a => a.status === 'COMPLETED').length;
  const totalRevenue = salonAppointments
    .filter(a => a.status !== 'CANCELLED' && a.status !== 'REJECTED')
    .reduce((sum, a) => sum + a.totalAmount, 0);

  // Service Edit/Add modal state
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState<SalonService | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [servicePrice, setServicePrice] = useState(500);
  const [serviceDuration, setServiceDuration] = useState(30);
  const [serviceDesc, setServiceDesc] = useState('');

  // Complaint response state
  const [replyComplaintId, setReplyComplaintId] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState('');

  // Edit Salon profile form state
  const [salonName, setSalonName] = useState(mySalon?.name || '');
  const [salonHours, setSalonHours] = useState(mySalon?.openingHours || '');
  const [salonPhone, setSalonPhone] = useState(mySalon?.phone || '');
  const [salonSavedMessage, setSalonSavedMessage] = useState(false);

  const openAddServiceModal = () => {
    setEditingService(null);
    setServiceName('');
    setServicePrice(500);
    setServiceDuration(30);
    setServiceDesc('');
    setShowServiceModal(true);
  };

  const openEditServiceModal = (s: SalonService) => {
    setEditingService(s);
    setServiceName(s.name);
    setServicePrice(s.price);
    setServiceDuration(s.durationMinutes);
    setServiceDesc(s.description);
    setShowServiceModal(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceName.trim()) return;

    if (editingService) {
      updateService({
        ...editingService,
        name: serviceName,
        price: Number(servicePrice),
        durationMinutes: Number(serviceDuration),
        description: serviceDesc
      });
    } else {
      addService({
        salonId: mySalon.id,
        categoryId: 'cat-1',
        name: serviceName,
        price: Number(servicePrice),
        durationMinutes: Number(serviceDuration),
        description: serviceDesc,
        image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80',
        isActive: true
      });
    }
    setShowServiceModal(false);
  };

  const handleSendComplaintReply = (e: React.FormEvent, complaintId: string) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    respondToComplaint(complaintId, replyMessage);
    setReplyMessage('');
    setReplyComplaintId(null);
  };

  const handleSaveSalonProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mySalon) return;
    updateSalon({
      ...mySalon,
      name: salonName,
      openingHours: salonHours,
      phone: salonPhone
    });
    setSalonSavedMessage(true);
    setTimeout(() => setSalonSavedMessage(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header & Sub-Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202E33] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-500/70 text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-emerald-400" />
              <span>Shop Admin Management Console</span>
            </span>
            <span className="text-gray-500">•</span>
            <span className="text-xs text-gray-400 font-mono">Assigned: {mySalon?.name}</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-white mt-1">
            Salon Command Center
          </h1>
        </div>

        {/* Status indicator */}
        <div className="flex items-center gap-2 bg-[#12181A] px-3.5 py-2 rounded-xl border border-[#202E33] text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-gray-300 font-medium">Salon Status: <strong className="text-emerald-400">Live & Accepting Bookings</strong></span>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex flex-wrap gap-2 text-xs font-semibold border-b border-[#202E33] pb-4">
        {[
          { id: 'OVERVIEW', label: 'Dashboard Overview', icon: Store },
          { id: 'APPOINTMENTS', label: `Appointments (${salonAppointments.length})`, icon: Calendar },
          { id: 'SERVICES', label: `Services & Pricing (${salonServices.length})`, icon: Sparkles },
          { id: 'COMPLAINTS', label: `Grievances (${salonComplaints.length})`, icon: MessageSquare },
          { id: 'SALON_PROFILE', label: 'Branch Settings', icon: Settings },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-[#12181A] border border-emerald-500 text-emerald-300 font-bold shadow-md shadow-emerald-950/40'
                  : 'bg-transparent text-gray-400 hover:text-white border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-8">
          
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Total Bookings</span>
              <div className="text-3xl font-serif font-bold text-white">{totalBookings}</div>
              <span className="text-[11px] text-emerald-400 font-medium">Recorded Appointments</span>
            </div>

            <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Confirmed Slots</span>
              <div className="text-3xl font-serif font-bold text-emerald-400">{confirmedBookings}</div>
              <span className="text-[11px] text-gray-400">{pendingBookings} pending requests</span>
            </div>

            <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Total Branch Revenue</span>
              <div className="text-3xl font-serif font-bold text-[#D4AF37]">{formatCurrencyINR(totalRevenue)}</div>
              <span className="text-[11px] text-gray-400">Combined Online & Salon Desk</span>
            </div>

            <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Pending Grievances</span>
              <div className="text-3xl font-serif font-bold text-rose-400">{salonComplaints.filter(c => c.status !== 'RESOLVED').length}</div>
              <span className="text-[11px] text-gray-400">Escalation SLA: &lt; 24h</span>
            </div>
          </div>

          {/* Today's Appointments Quick Glance */}
          <div className="bg-[#12181A] border border-[#202E33] rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-serif font-bold text-white">Incoming Appointments</h3>
                <p className="text-xs text-gray-400">Real-time slot monitoring</p>
              </div>
              <button
                onClick={() => setActiveTab('APPOINTMENTS')}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                <span>Full List</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {salonAppointments.slice(0, 3).map(apt => (
                <div
                  key={apt.id}
                  className="bg-[#0B0F10] border border-[#1C262A] p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#D4AF37]">{apt.appointmentNumber}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                        {apt.status}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-white">{apt.customerName} ({apt.customerPhone})</div>
                    <div className="text-xs text-gray-400 flex items-center gap-2">
                      <Calendar className="w-3 h-3 text-[#D4AF37]" />
                      <span>{apt.date} at {apt.timeSlot}</span>
                      <span>•</span>
                      <span>{apt.services.map(s => s.name).join(', ')}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {apt.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => updateAppointmentStatus(apt.id, 'CONFIRMED')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg"
                        >
                          Confirm Slot
                        </button>
                        <button
                          onClick={() => updateAppointmentStatus(apt.id, 'REJECTED')}
                          className="px-3 py-1.5 bg-rose-950 border border-rose-600 text-rose-300 text-xs rounded-lg hover:bg-rose-900"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {apt.status === 'CONFIRMED' && (
                      <button
                        onClick={() => updateAppointmentStatus(apt.id, 'COMPLETED')}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPOINTMENTS MANAGEMENT */}
      {activeTab === 'APPOINTMENTS' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-serif font-bold text-white">All Branch Bookings ({salonAppointments.length})</h3>
            <span className="text-xs text-gray-400">Preventing double-booking & overlaps</span>
          </div>

          <div className="space-y-4">
            {salonAppointments.map(apt => (
              <div
                key={apt.id}
                className="bg-[#12181A] border border-[#202E33] rounded-2xl p-6 space-y-4 shadow-lg"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C262A] pb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-mono font-bold text-[#D4AF37]">{apt.appointmentNumber}</span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#0B0F10] border border-[#202E33] text-gray-200">
                        Status: <strong className="text-emerald-400">{apt.status}</strong>
                      </span>
                    </div>
                    <h4 className="text-base font-serif font-bold text-white mt-1">
                      Client: {apt.customerName}
                    </h4>
                    <div className="text-xs text-gray-400 flex items-center gap-3 mt-1">
                      <span>Phone: {apt.customerPhone}</span>
                      <span>•</span>
                      <span>Email: {apt.customerEmail}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-bold text-[#D4AF37]">{formatCurrencyINR(apt.totalAmount)}</div>
                    <span className="text-[11px] text-gray-400 block">{apt.paymentMethod} ({apt.paymentStatus})</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-[#0B0F10] p-3.5 rounded-xl border border-[#1C262A] space-y-1">
                    <span className="text-gray-500 uppercase text-[10px] block font-semibold">Allocated Time</span>
                    <div className="text-white font-medium flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{apt.date} at {apt.timeSlot}</span>
                    </div>
                    {apt.specialNotes && (
                      <p className="text-gray-400 text-[11px] pt-1">
                        <strong className="text-gray-300">Client Note:</strong> {apt.specialNotes}
                      </p>
                    )}
                  </div>

                  <div className="bg-[#0B0F10] p-3.5 rounded-xl border border-[#1C262A] space-y-1">
                    <span className="text-gray-500 uppercase text-[10px] block font-semibold">Services ({apt.services.length})</span>
                    <div className="space-y-1">
                      {apt.services.map((s, idx) => (
                        <div key={idx} className="flex justify-between text-gray-300">
                          <span>{s.name} ({s.durationMinutes}m)</span>
                          <span className="text-[#D4AF37]">{formatCurrencyINR(s.price)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Status Update Actions */}
                <div className="pt-3 border-t border-[#1C262A] flex flex-wrap items-center justify-end gap-3">
                  {apt.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => updateAppointmentStatus(apt.id, 'CONFIRMED')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept & Confirm Slot</span>
                      </button>
                      <button
                        onClick={() => updateAppointmentStatus(apt.id, 'REJECTED')}
                        className="px-4 py-2 bg-rose-950/70 border border-rose-600 text-rose-300 text-xs rounded-xl hover:bg-rose-900 transition-all flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject Booking</span>
                      </button>
                    </>
                  )}

                  {apt.status === 'CONFIRMED' && (
                    <button
                      onClick={() => updateAppointmentStatus(apt.id, 'COMPLETED')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Service Completed</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SERVICE MANAGEMENT */}
      {activeTab === 'SERVICES' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-serif font-bold text-white">Services & Pricing Menu</h3>
              <p className="text-xs text-gray-400">Configure prices, durations and descriptions displayed to clients</p>
            </div>
            <button
              onClick={openAddServiceModal}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Service</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {salonServices.map(service => (
              <div
                key={service.id}
                className="bg-[#12181A] border border-[#202E33] rounded-2xl overflow-hidden p-5 space-y-4 flex flex-col justify-between hover:border-emerald-500/50 transition-all shadow-lg"
              >
                <div className="space-y-3">
                  <div className="h-36 rounded-xl overflow-hidden relative">
                    <img src={service.image} alt={service.name} className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[11px] text-gray-300 font-medium">
                      {service.durationMinutes} mins
                    </span>
                  </div>

                  <div>
                    <h4 className="font-serif font-bold text-white text-base">{service.name}</h4>
                    <p className="text-xs text-gray-400 line-clamp-2 mt-1">{service.description}</p>
                    <div className="text-lg font-bold text-[#D4AF37] mt-2">
                      {formatCurrencyINR(service.price)}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#1C262A] flex items-center justify-end gap-2">
                  <button
                    onClick={() => openEditServiceModal(service)}
                    className="p-2 bg-[#0B0F10] border border-[#202E33] hover:border-[#D4AF37] rounded-lg text-gray-300 hover:text-white transition-colors"
                    title="Edit Service"
                  >
                    <Edit className="w-4 h-4 text-[#D4AF37]" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this service permanently?')) {
                        deleteService(service.id);
                      }
                    }}
                    className="p-2 bg-[#0B0F10] border border-[#202E33] hover:border-rose-600 rounded-lg text-gray-300 hover:text-rose-400 transition-colors"
                    title="Delete Service"
                  >
                    <Trash2 className="w-4 h-4 text-rose-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: COMPLAINTS MANAGEMENT */}
      {activeTab === 'COMPLAINTS' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-serif font-bold text-white">Grievance Redressal Center</h3>
            <p className="text-xs text-gray-400">
              Respond directly to customers, take actions, or escalate complex disputes to Super Admin.
            </p>
          </div>

          <div className="space-y-4">
            {salonComplaints.length === 0 ? (
              <div className="bg-[#12181A] border border-[#202E33] rounded-2xl p-12 text-center text-xs text-gray-400">
                No active complaints filed for this salon branch.
              </div>
            ) : (
              salonComplaints.map(cmp => (
                <div
                  key={cmp.id}
                  className="bg-[#12181A] border border-[#202E33] rounded-2xl p-6 space-y-4 shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1C262A] pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#D4AF37]">{cmp.complaintNumber}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950 border border-amber-600 text-amber-300 font-semibold">
                          {cmp.status} {cmp.isEscalatedToSuperAdmin ? '• ESCALATED' : ''}
                        </span>
                      </div>
                      <h4 className="text-base font-serif font-bold text-white mt-1">{cmp.subject}</h4>
                      <span className="text-xs text-gray-400">Customer: {cmp.customerName} ({cmp.customerPhone})</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {cmp.status !== 'RESOLVED' && (
                        <>
                          <button
                            onClick={() => resolveComplaint(cmp.id)}
                            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold"
                          >
                            Mark Resolved
                          </button>
                          {!cmp.isEscalatedToSuperAdmin && (
                            <button
                              onClick={() => escalateComplaint(cmp.id)}
                              className="px-3 py-1.5 bg-amber-950 border border-amber-600 text-amber-300 rounded-lg text-xs font-semibold hover:bg-amber-900"
                            >
                              Escalate to Super Admin
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-gray-300 bg-[#0B0F10] p-3.5 rounded-xl border border-[#1C262A]">
                    {cmp.description}
                  </p>

                  {/* Previous responses */}
                  <div className="space-y-2">
                    {cmp.responses.map(res => (
                      <div key={res.id} className="p-3 bg-[#0e1618] border border-[#1C262A] rounded-xl text-xs space-y-1">
                        <div className="flex justify-between text-gray-400 text-[11px]">
                          <strong className="text-emerald-400">{res.authorName} ({res.authorRole})</strong>
                          <span>{new Date(res.createdAt).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-gray-200">{res.message}</p>
                      </div>
                    ))}
                  </div>

                  {/* Reply Form */}
                  <form onSubmit={(e) => handleSendComplaintReply(e, cmp.id)} className="pt-2 flex gap-2">
                    <input
                      type="text"
                      placeholder="Type a formal resolution response to the customer..."
                      value={replyComplaintId === cmp.id ? replyMessage : ''}
                      onFocus={() => setReplyComplaintId(cmp.id)}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      className="flex-1 px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-colors"
                    >
                      Post Reply
                    </button>
                  </form>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: SALON PROFILE & SETTINGS */}
      {activeTab === 'SALON_PROFILE' && (
        <div className="bg-[#12181A] border border-[#202E33] rounded-2xl p-6 sm:p-8 space-y-6 max-w-2xl">
          <div>
            <h3 className="text-xl font-serif font-bold text-white">Branch Operational Configuration</h3>
            <p className="text-xs text-gray-400">Manage public salon hours, contact information, and availability</p>
          </div>

          <form onSubmit={handleSaveSalonProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Salon Legal / Brand Name</label>
              <input
                type="text"
                value={salonName}
                onChange={(e) => setSalonName(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Operational Hours</label>
              <input
                type="text"
                value={salonHours}
                onChange={(e) => setSalonHours(e.target.value)}
                placeholder="e.g. 09:00 AM - 09:30 PM"
                className="w-full px-3 py-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Direct Help Desk Phone</label>
              <input
                type="text"
                value={salonPhone}
                onChange={(e) => setSalonPhone(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {salonSavedMessage && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-500 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Salon settings saved successfully and live on the customer website.</span>
              </div>
            )}

            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
            >
              Update Salon Profile
            </button>
          </form>
        </div>
      )}

      {/* Add / Edit Service Modal */}
      {showServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#12181A] border border-[#D4AF37] rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl">
            <h3 className="text-xl font-serif font-bold text-white">
              {editingService ? 'Edit Salon Service' : 'Add New Salon Service'}
            </h3>

            <form onSubmit={handleSaveService} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-300 mb-1">Service Name</label>
                <input
                  type="text"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  required
                  placeholder="e.g. Royal Beard Spa & Trim"
                  className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-300 mb-1">Price (₹ INR)</label>
                  <input
                    type="number"
                    value={servicePrice}
                    onChange={(e) => setServicePrice(Number(e.target.value))}
                    required
                    min={50}
                    className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-300 mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    value={serviceDuration}
                    onChange={(e) => setServiceDuration(Number(e.target.value))}
                    required
                    min={10}
                    className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-300 mb-1">Service Description</label>
                <textarea
                  rows={3}
                  value={serviceDesc}
                  onChange={(e) => setServiceDesc(e.target.value)}
                  placeholder="Describe treatment procedures, benefits, and special tools used..."
                  className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#D4AF37] hover:bg-[#AA820A] text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  Save Service
                </button>
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="px-4 py-2.5 bg-[#202E33] text-gray-300 text-xs rounded-xl hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
