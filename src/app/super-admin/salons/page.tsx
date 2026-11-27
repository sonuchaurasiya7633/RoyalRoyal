'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Store, Plus, Search, Check, XCircle, ShieldCheck, MapPin,
  Phone, Mail, Star, ExternalLink, AlertCircle
} from 'lucide-react';

export default function SuperAdminSalonsPage() {
  const { salons, toggleSalonApproval, toggleSalonStatus, addSalon } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('New Delhi');
  const [phone, setPhone] = useState('+91 11 9876 5432');
  const [email, setEmail] = useState('branch@rohitroyal.com');
  const [openingHours, setOpeningHours] = useState('09:00 AM - 09:30 PM');

  const filtered = salons.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateSalon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addSalon({
      name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      tagline: 'Imperial Grooming & Wellness Haven',
      description: 'A newly vetted RohitRoyal partner studio equipped with certified master grooming specialists.',
      address,
      city,
      state: 'Delhi',
      zipCode: '110001',
      latitude: 28.6328,
      longitude: 77.2197,
      phone,
      email,
      rating: 5.0,
      totalReviews: 1,
      images: ['https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'],
      bannerImage: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
      openingHours,
      openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      isActive: true,
      isApproved: true,
      shopAdminId: 'user-shop-1'
    });

    setShowModal(false);
    setName('');
    setAddress('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-wider">Network Franchise & Partner Salons</span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Salon Ecosystem Governance</h1>
          <p className="text-xs text-gray-400 mt-1">Approve partner applications, suspend non-compliant venues, or manually onboard new branches.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#D4AF37]/20 hover:opacity-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Partner Salon</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-[#12181A] border border-[#202E33] p-4 rounded-2xl flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by branch name, address, or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-[#D4AF37]"
          />
        </div>
        <span className="text-xs text-gray-400 hidden sm:inline">
          Network Salons: <strong className="text-white font-bold">{salons.length} Locations</strong>
        </span>
      </div>

      {/* Salons Table / Cards */}
      <div className="space-y-4">
        {filtered.map(salon => (
          <div
            key={salon.id}
            className="bg-[#12181A] border border-[#202E33] hover:border-[#D4AF37]/40 rounded-2xl p-6 transition-all shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-lg font-serif font-bold text-white">{salon.name}</h3>
                
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold ${
                  salon.isApproved
                    ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                    : 'bg-amber-950 border-amber-500 text-amber-300'
                }`}>
                  {salon.isApproved ? 'Approved Partner' : 'Pending Verification'}
                </span>

                <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold ${
                  salon.isActive
                    ? 'bg-blue-950 border-blue-500 text-blue-300'
                    : 'bg-rose-950 border-rose-500 text-rose-300'
                }`}>
                  {salon.isActive ? 'Active on Discovery' : 'Suspended'}
                </span>
              </div>

              <div className="text-xs text-gray-400 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-emerald-400" /> {salon.address}, {salon.city}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-gray-500" /> {salon.phone}</span>
                <span>•</span>
                <span className="flex items-center gap-1 text-[#D4AF37]"><Star className="w-3 h-3 fill-[#D4AF37]" /> {salon.rating} ★ ({salon.totalReviews} reviews)</span>
              </div>

              <p className="text-xs text-gray-300 line-clamp-1">{salon.tagline}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-end lg:self-center shrink-0">
              <button
                onClick={() => toggleSalonApproval(salon.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all ${
                  salon.isApproved
                    ? 'bg-amber-950/60 border-amber-600 text-amber-300 hover:bg-amber-900'
                    : 'bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500'
                }`}
              >
                {salon.isApproved ? 'Revoke Approval' : 'Approve Branch'}
              </button>

              <button
                onClick={() => toggleSalonStatus(salon.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all ${
                  salon.isActive
                    ? 'bg-rose-950/60 border-rose-600 text-rose-300 hover:bg-rose-900'
                    : 'bg-[#202E33] border-gray-600 text-gray-300 hover:text-white'
                }`}
              >
                {salon.isActive ? 'Suspend' : 'Reactivate'}
              </button>

              <a
                href={`/salons/${salon.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-[#0B0F10] border border-[#202E33] text-gray-300 hover:text-[#D4AF37] transition-colors"
                title="View Customer Page"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Register Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#12181A] border border-[#D4AF37] rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl">
            <h3 className="text-xl font-serif font-bold text-white">Register New Salon Branch</h3>

            <form onSubmit={handleCreateSalon} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 mb-1 font-medium">Salon Legal Name</label>
                <input
                  type="text"
                  placeholder="e.g. RohitRoyal Haute Studio Saket"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1 font-medium">Street Address</label>
                <input
                  type="text"
                  placeholder="e.g. District Centre, Saket"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 mb-1 font-medium">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 mb-1 font-medium">Contact Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 mb-1 font-medium">Official Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#D4AF37] hover:bg-[#AA820A] text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  Confirm & Provision Salon
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
