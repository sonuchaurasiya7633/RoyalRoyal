'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { MapPin, Star, Clock, Search, Phone, CheckCircle2, ArrowRight, Building } from 'lucide-react';

export default function SalonsPage() {
  const { salons } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('all');

  // Filter approved and active salons
  let filtered = salons.filter(s => s.isApproved && s.isActive);

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q) ||
      s.city.toLowerCase().includes(q)
    );
  }

  if (selectedCity !== 'all') {
    filtered = filtered.filter(s => s.city.toLowerCase() === selectedCity.toLowerCase());
  }

  const cities = Array.from(new Set(salons.map(s => s.city)));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-[#E0F2FE] light:text-[#C2185B] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
          <Building className="w-3.5 h-3.5" /> Destination Barber Studios
        </span>
        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white light:text-slate-900">
          Discover Premier <span className="raspberry-gradient">RohitRoyal</span> Studios
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 light:text-slate-600">
          Experience our world-class physical salons across premium metro locations. Walk in or reserve your chair online with zero waiting time.
        </p>
      </div>

      {/* Discovery & City Filter Bar */}
      <div className="glass-card border border-[#2C0F27] light:border-pink-200 p-6 rounded-3xl space-y-4 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search studio by name, area, landmark, or street..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#180B1B] light:bg-slate-50 border border-[#2C0F27] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 placeholder-gray-500 focus:outline-none focus:border-[#C2185B] transition-all"
            />
          </div>

          {/* City Filter */}
          <div className="flex items-center gap-2">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#180B1B] light:bg-slate-50 border border-[#2C0F27] light:border-pink-200 rounded-xl text-xs text-gray-300 light:text-slate-800 focus:outline-none focus:border-[#C2185B]"
            >
              <option value="all">All Studio Locations / Cities</option>
              {cities.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-400 light:text-slate-500 pt-2 border-t border-[#2C0F27] light:border-pink-100">
          <span>Showing <strong className="text-white light:text-slate-900">{filtered.length}</strong> verified luxury studios</span>
          <span className="text-emerald-400 text-[11px] flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" /> Direct In-Studio Appointments
          </span>
        </div>
      </div>

      {/* Salons List / Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 glass-card border border-[#2C0F27] light:border-slate-200 rounded-3xl space-y-4">
          <MapPin className="w-12 h-12 text-[#C2185B] mx-auto" />
          <h3 className="text-xl font-bold font-serif text-white light:text-slate-900">No studios found matching your search</h3>
          <p className="text-xs text-gray-400 light:text-slate-600 max-w-md mx-auto">
            Try adjusting your search keyword or city filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((salon) => (
            <div
              key={salon.id}
              className="glass-card border border-[#2C0F27] light:border-slate-200 rounded-3xl overflow-hidden hover:border-[#C2185B]/60 transition-all duration-300 flex flex-col justify-between group shadow-lg"
            >
              <div>
                {/* Image Banner */}
                <div className="h-52 w-full relative overflow-hidden bg-[#180B1B]">
                  <img
                    src={(salon as any).image || salon.images?.[0] || 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=800'}
                    alt={salon.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-full text-amber-400 text-xs font-bold border border-amber-400/20">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{salon.rating}</span>
                  </div>
                  <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#180B1B]/80 backdrop-blur-md rounded-full text-[#E0F2FE] light:text-[#C2185B] text-[10px] font-bold uppercase tracking-wider border border-[#2C0F27]">
                    {salon.city}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="font-serif font-bold text-lg text-white light:text-slate-900 group-hover:text-[#E0F2FE] light:group-hover:text-[#C2185B] transition-colors">
                      {salon.name}
                    </h3>
                    <p className="text-xs text-gray-400 light:text-slate-600 flex items-start gap-1.5 mt-2 leading-relaxed">
                      <MapPin className="w-4 h-4 text-[#C2185B] shrink-0 mt-0.5" />
                      <span>{salon.address}</span>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#2C0F27] light:border-slate-100 flex items-center justify-between text-xs text-gray-400 light:text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#E0F2FE] light:text-[#C2185B]" />
                      <span>{salon.openingHours}</span>
                    </span>
                    <span className="flex items-center gap-1.5 font-medium text-white light:text-slate-900">
                      <Phone className="w-3.5 h-3.5 text-[#C2185B]" />
                      <span>{salon.phone}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-6 pt-0 flex items-center gap-3">
                <Link
                  href={`/salons/${salon.id}`}
                  className="flex-1 py-2.5 text-center text-xs font-bold rounded-xl bg-[#180B1B] light:bg-slate-100 border border-[#2C0F27] light:border-slate-300 text-white light:text-slate-800 hover:border-[#C2185B] transition-all"
                >
                  View Studio
                </Link>
                <Link
                  href="/#booking"
                  className="flex-1 py-2.5 text-center text-xs font-bold rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Book Chair</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
