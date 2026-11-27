'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Store, MapPin, Clock, Phone, Mail, CheckCircle2, Save, ExternalLink } from 'lucide-react';

export default function ShopAdminSettingsPage() {
  const { salons, updateSalon } = useApp();
  const mySalon = salons[0];

  const [name, setName] = useState(mySalon?.name || '');
  const [tagline, setTagline] = useState(mySalon?.tagline || '');
  const [hours, setHours] = useState(mySalon?.openingHours || '09:00 AM - 09:30 PM');
  const [phone, setPhone] = useState(mySalon?.phone || '');
  const [email, setEmail] = useState(mySalon?.email || '');
  const [address, setAddress] = useState(mySalon?.address || '');
  const [city, setCity] = useState(mySalon?.city || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mySalon) return;

    updateSalon({
      ...mySalon,
      name,
      tagline,
      openingHours: hours,
      phone,
      email,
      address,
      city
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  return (
    <div className="max-w-4xl space-y-6">
      
      {/* Header */}
      <div>
        <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">Branch Identity & Metadata</span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Salon Profile, Schedule & Geolocation</h1>
        <p className="text-xs text-gray-400 mt-1">Manage public branch information, operational hours, and contact details displayed on the client website.</p>
      </div>

      <div className="bg-[#12181A] border border-[#202E33] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <form onSubmit={handleSave} className="space-y-5 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Salon Legal / Brand Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-gray-300 font-semibold mb-1">Branch Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Operating Hours</label>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="e.g. 09:00 AM - 09:30 PM"
                required
                className="w-full px-3.5 py-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-gray-300 font-semibold mb-1">Helpdesk Direct Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Official Branch Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-gray-300 font-semibold mb-1">City / District</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1">Street Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Google Maps link preview */}
          <div className="p-4 bg-[#0B0F10] border border-[#1C262A] rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-emerald-400" />
              <div>
                <span className="font-semibold text-white block">Google Maps Integration Coordinates</span>
                <span className="text-[11px] text-gray-400">Lat: {mySalon?.latitude}, Lng: {mySalon?.longitude}</span>
              </div>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ' ' + address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
            >
              <span>Test Map View</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {savedSuccess && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-500 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Branch parameters successfully synced with customer portal and discovery directory!</span>
            </div>
          )}

          <button
            type="submit"
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-950/40"
          >
            <Save className="w-4 h-4" />
            <span>Update Branch Information</span>
          </button>
        </form>
      </div>

    </div>
  );
}
