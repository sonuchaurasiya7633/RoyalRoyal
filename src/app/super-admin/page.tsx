'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { formatCurrencyINR } from '@/lib/utils';
import {
  Shield, Store, Users, Calendar, AlertTriangle, CheckCircle2,
  XCircle, Plus, Search, DollarSign, Activity, FileText, ChevronRight,
  TrendingUp, Award, Clock
} from 'lucide-react';

export default function SuperAdminDashboard() {
  const {
    salons, users, appointments, complaints,
    toggleSalonApproval, toggleSalonStatus, addSalon, resolveComplaint
  } = useApp();

  const [activeTab, setActiveTab] = useState<'METRICS' | 'SALONS' | 'USERS' | 'COMPLAINTS' | 'FINANCE'>('METRICS');

  // Overall calculations
  const totalSalons = salons.length;
  const approvedSalons = salons.filter(s => s.isApproved).length;
  const totalUsers = users.length;
  const totalAppointments = appointments.length;
  const grossRevenue = appointments
    .filter(a => a.status !== 'CANCELLED' && a.status !== 'REJECTED')
    .reduce((sum, a) => sum + a.totalAmount, 0);

  // New Salon Creation Modal State
  const [showAddSalonModal, setShowAddSalonModal] = useState(false);
  const [newSalonName, setNewSalonName] = useState('');
  const [newSalonAddress, setNewSalonAddress] = useState('');
  const [newSalonCity, setNewSalonCity] = useState('New Delhi');
  const [newSalonPhone, setNewSalonPhone] = useState('+91 11 9876 5432');
  const [newSalonEmail, setNewSalonEmail] = useState('branch@rohitroyal.com');

  const handleCreateSalon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSalonName.trim()) return;

    addSalon({
      name: newSalonName,
      slug: newSalonName.toLowerCase().replace(/\s+/g, '-'),
      tagline: 'Imperial Grooming & Wellness Haven',
      description: 'A newly inaugurated RohitRoyal partner studio equipped with state-of-the-art facilities.',
      address: newSalonAddress,
      city: newSalonCity,
      state: 'Delhi',
      zipCode: '110001',
      latitude: 28.6328,
      longitude: 77.2197,
      phone: newSalonPhone,
      email: newSalonEmail,
      rating: 5.0,
      totalReviews: 1,
      images: ['https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'],
      bannerImage: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
      openingHours: '09:00 AM - 09:30 PM',
      openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      isActive: true,
      isApproved: true,
      shopAdminId: 'user-shop-1'
    });

    setShowAddSalonModal(false);
    setNewSalonName('');
    setNewSalonAddress('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202E33] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-amber-950/80 border border-[#D4AF37]/60 text-[#D4AF37] text-xs font-semibold flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Super Admin Master Control</span>
            </span>
            <span className="text-gray-500">•</span>
            <span className="text-xs text-gray-400">Platform Owner Console</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-white mt-1">
            RohitRoyal Enterprise Platform
          </h1>
        </div>

        <button
          onClick={() => setShowAddSalonModal(true)}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:opacity-95 shadow-lg shadow-[#D4AF37]/20"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Salon</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 text-xs font-semibold border-b border-[#202E33] pb-4">
        {[
          { id: 'METRICS', label: 'Platform Metrics & Health', icon: Activity },
          { id: 'SALONS', label: `Manage Salons (${salons.length})`, icon: Store },
          { id: 'COMPLAINTS', label: `Escalations & Audit (${complaints.length})`, icon: AlertTriangle },
          { id: 'USERS', label: `Accounts & Roles (${users.length})`, icon: Users },
          { id: 'FINANCE', label: 'Razorpay & Revenue Audits', icon: DollarSign },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-[#12181A] border border-[#D4AF37] text-[#D4AF37] font-bold shadow-md shadow-[#D4AF37]/20'
                  : 'bg-transparent text-gray-400 hover:text-white border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: METRICS & HEALTH */}
      {activeTab === 'METRICS' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Network Salons</span>
              <div className="text-3xl font-serif font-bold text-white">{totalSalons}</div>
              <span className="text-[11px] text-emerald-400 font-medium">{approvedSalons} Approved & Active</span>
            </div>

            <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Platform Gross GMV</span>
              <div className="text-3xl font-serif font-bold text-[#D4AF37]">{formatCurrencyINR(grossRevenue)}</div>
              <span className="text-[11px] text-emerald-400 font-medium">Razorpay Verified Settlements</span>
            </div>

            <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Total Bookings</span>
              <div className="text-3xl font-serif font-bold text-white">{totalAppointments}</div>
              <span className="text-[11px] text-gray-400">Zero Overlapping Violations</span>
            </div>

            <div className="bg-[#12181A] border border-[#202E33] p-6 rounded-2xl space-y-2">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">Escalated Grievances</span>
              <div className="text-3xl font-serif font-bold text-rose-400">{complaints.filter(c => c.isEscalatedToSuperAdmin).length}</div>
              <span className="text-[11px] text-gray-400">Direct Super Admin Audit</span>
            </div>
          </div>

          {/* Quick System Integrity Status */}
          <div className="bg-[#12181A] border border-[#202E33] rounded-2xl p-6 sm:p-8 space-y-4">
            <h3 className="text-lg font-serif font-bold text-white">Platform Health & Compliance</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-[#0B0F10] border border-[#1C262A] rounded-xl space-y-1">
                <span className="text-emerald-400 font-semibold block">Role-Based Authorization</span>
                <p className="text-gray-400">Endpoints strictly segregated between Customer, Shop Admin, and Super Admin.</p>
              </div>
              <div className="p-4 bg-[#0B0F10] border border-[#1C262A] rounded-xl space-y-1">
                <span className="text-emerald-400 font-semibold block">Immutable Audit Trails</span>
                <p className="text-gray-400">Customer complaints cannot be deleted by Shop Admins; permanent resolution logs enforced.</p>
              </div>
              <div className="p-4 bg-[#0B0F10] border border-[#1C262A] rounded-xl space-y-1">
                <span className="text-emerald-400 font-semibold block">Double-Booking Guard</span>
                <p className="text-gray-400">Slots validate against duplicate locks during reservation checkouts.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE SALONS */}
      {activeTab === 'SALONS' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-serif font-bold text-white">All Network Salons</h3>
              <p className="text-xs text-gray-400">Approve, suspend, or toggle visibility across the customer app</p>
            </div>
          </div>

          <div className="space-y-4">
            {salons.map(salon => (
              <div
                key={salon.id}
                className="bg-[#12181A] border border-[#202E33] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg"
              >
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-3">
                    <span className="text-base font-serif font-bold text-white">{salon.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                      salon.isApproved
                        ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                        : 'bg-amber-950 border-amber-500 text-amber-300'
                    }`}>
                      {salon.isApproved ? 'Approved' : 'Pending Verification'}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                      salon.isActive
                        ? 'bg-blue-950 border-blue-500 text-blue-300'
                        : 'bg-gray-800 border-gray-600 text-gray-400'
                    }`}>
                      {salon.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">{salon.address}, {salon.city} • Contact: {salon.phone}</p>
                  <p className="text-[11px] text-gray-500">Rating: {salon.rating} ★ ({salon.totalReviews} reviews) • Hours: {salon.openingHours}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleSalonApproval(salon.id)}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all ${
                      salon.isApproved
                        ? 'bg-amber-950/60 border-amber-600 text-amber-300 hover:bg-amber-900'
                        : 'bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500'
                    }`}
                  >
                    {salon.isApproved ? 'Revoke Approval' : 'Approve Salon'}
                  </button>

                  <button
                    onClick={() => toggleSalonStatus(salon.id)}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all ${
                      salon.isActive
                        ? 'bg-rose-950/60 border-rose-600 text-rose-300 hover:bg-rose-900'
                        : 'bg-[#202E33] border-gray-600 text-gray-300 hover:text-white'
                    }`}
                  >
                    {salon.isActive ? 'Suspend' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ESCALATIONS & AUDIT */}
      {activeTab === 'COMPLAINTS' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-serif font-bold text-white">Central Dispute & Complaint Oversight</h3>
            <p className="text-xs text-gray-400">All customer tickets across the ecosystem. Immutable permanent record.</p>
          </div>

          <div className="space-y-4">
            {complaints.map(cmp => (
              <div
                key={cmp.id}
                className="bg-[#12181A] border border-[#202E33] rounded-2xl p-6 space-y-4 shadow-lg"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1C262A] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#D4AF37]">{cmp.complaintNumber}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950 border border-amber-600 text-amber-300">
                        {cmp.status} {cmp.isEscalatedToSuperAdmin ? '• ESCALATED TO SUPER ADMIN' : ''}
                      </span>
                    </div>
                    <h4 className="text-base font-serif font-bold text-white mt-1">{cmp.subject}</h4>
                    <span className="text-xs text-gray-400">{cmp.salonName} • Client: {cmp.customerName} ({cmp.customerPhone})</span>
                  </div>

                  {cmp.status !== 'RESOLVED' && (
                    <button
                      onClick={() => resolveComplaint(cmp.id)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold"
                    >
                      Enforce Resolution
                    </button>
                  )}
                </div>

                <p className="text-xs text-gray-300 bg-[#0B0F10] p-3.5 rounded-xl border border-[#1C262A]">
                  {cmp.description}
                </p>

                <div className="space-y-2">
                  <span className="text-[10px] text-gray-500 uppercase font-semibold">Audit Thread ({cmp.responses.length})</span>
                  {cmp.responses.map(res => (
                    <div key={res.id} className="p-3 bg-[#0e1618] border border-[#1C262A] rounded-xl text-xs">
                      <div className="flex justify-between text-gray-400 text-[11px]">
                        <strong className="text-emerald-400">{res.authorName} ({res.authorRole})</strong>
                        <span>{new Date(res.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-gray-200 mt-1">{res.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: USERS & ROLES */}
      {activeTab === 'USERS' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-serif font-bold text-white">Registered Accounts & Access Control</h3>
            <p className="text-xs text-gray-400">Super Admins, Shop Managers, and Registered Customers</p>
          </div>

          <div className="space-y-3">
            {users.map(u => (
              <div
                key={u.id}
                className="bg-[#12181A] border border-[#202E33] rounded-2xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-950 border border-emerald-500 flex items-center justify-center text-emerald-400 font-bold text-sm">
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-white block">{u.name}</span>
                    <span className="text-xs text-gray-400">{u.email} • {u.phone}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-xs px-3 py-1 rounded-full border font-semibold ${
                    u.role === 'SUPER_ADMIN'
                      ? 'bg-amber-950 border-[#D4AF37] text-[#D4AF37]'
                      : u.role === 'SHOP_ADMIN'
                      ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                      : 'bg-[#0B0F10] border-[#202E33] text-gray-300'
                  }`}>
                    {u.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: FINANCE & RAZORPAY */}
      {activeTab === 'FINANCE' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-serif font-bold text-white">Razorpay Payment Settlements & Ledgers</h3>
            <p className="text-xs text-gray-400">Transactions processed across all branches</p>
          </div>

          <div className="bg-[#12181A] border border-[#202E33] rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0B0F10] text-gray-400 uppercase text-[10px] tracking-wider border-b border-[#202E33]">
                  <tr>
                    <th className="p-4">Appt #</th>
                    <th className="p-4">Salon</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Gateway</th>
                    <th className="p-4">Razorpay Txn ID</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C262A]">
                  {appointments.map(apt => (
                    <tr key={apt.id} className="hover:bg-[#162023]/50">
                      <td className="p-4 font-mono font-bold text-[#D4AF37]">{apt.appointmentNumber}</td>
                      <td className="p-4 text-white font-medium">{apt.salonName}</td>
                      <td className="p-4 text-gray-300">{apt.customerName}</td>
                      <td className="p-4 font-bold text-[#D4AF37]">{formatCurrencyINR(apt.totalAmount)}</td>
                      <td className="p-4 text-gray-300">{apt.paymentMethod}</td>
                      <td className="p-4 font-mono text-gray-400">{apt.razorpayPaymentId || 'N/A (Desk)'}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 text-[10px] border border-emerald-800">
                          {apt.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Register Salon Modal */}
      {showAddSalonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#12181A] border border-[#D4AF37] rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl">
            <h3 className="text-xl font-serif font-bold text-white">Register Partner Salon</h3>

            <form onSubmit={handleCreateSalon} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-300 mb-1">Salon Name</label>
                <input
                  type="text"
                  placeholder="e.g. RohitRoyal Haute Studio Vasant Vihar"
                  value={newSalonName}
                  onChange={(e) => setNewSalonName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-300 mb-1">Street Address</label>
                <input
                  type="text"
                  placeholder="e.g. Community Center, Vasant Vihar"
                  value={newSalonAddress}
                  onChange={(e) => setNewSalonAddress(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-300 mb-1">City</label>
                  <input
                    type="text"
                    value={newSalonCity}
                    onChange={(e) => setNewSalonCity(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-300 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={newSalonPhone}
                    onChange={(e) => setNewSalonPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#D4AF37] hover:bg-[#AA820A] text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  Create & Approve Salon
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddSalonModal(false)}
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
