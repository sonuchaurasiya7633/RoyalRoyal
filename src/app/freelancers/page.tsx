'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useCMS } from '@/context/CMSContext';
import { formatCurrencyINR } from '@/lib/utils';
import { Search, Star, MapPin, Briefcase, Clock, Home, Store, ArrowRight, Filter } from 'lucide-react';

const CAT_LABELS: Record<string, string> = {
  HAIRSTYLIST: 'Hairstylist', BARBER: 'Barber', MAKEUP_ARTIST: 'Makeup Artist',
  BRIDAL_MAKEUP_ARTIST: 'Bridal Specialist', BEAUTICIAN: 'Beautician', NAIL_ARTIST: 'Nail Artist',
  HAIR_COLOR_SPECIALIST: 'Colour Specialist', SKINCARE_PROFESSIONAL: 'Skincare Pro', GROOMING_SPECIALIST: 'Grooming Expert',
};

export default function FreelancerMarketplacePage() {
  const { freelancerProfiles } = useCMS();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [locationFilter, setLocationFilter] = useState('');
  const [serviceType, setServiceType] = useState<'ALL' | 'HOME' | 'SALON'>('ALL');

  const activeProfiles = freelancerProfiles.filter(p => p.isActive);
  const categories = ['ALL', ...Array.from(new Set(activeProfiles.map(p => p.category)))];

  const filtered = activeProfiles.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.bio.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'ALL' || p.category === categoryFilter;
    const matchLoc = !locationFilter || p.city.toLowerCase().includes(locationFilter.toLowerCase()) || p.serviceLocations.some(l => l.toLowerCase().includes(locationFilter.toLowerCase()));
    const matchType = serviceType === 'ALL' || (serviceType === 'HOME' ? p.homeService : p.salonService);
    return matchSearch && matchCat && matchLoc && matchType;
  });

  return (
    <div className="min-h-screen bg-[#070A0B] text-white">
      {/* Header */}
      <section className="bg-[#0A0D0E] border-b border-[#1A2426] py-16 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <span className="text-[#00D2FF] text-xs font-bold tracking-widest uppercase mb-3 block">RohitRoyal Network</span>
          <h1 className="text-4xl md:text-5xl font-serif font-black text-white mb-4">Freelancer Marketplace</h1>
          <p className="text-gray-400 max-w-xl mx-auto mb-8">Book verified, professional beauty and grooming experts for home visits or salon sessions.</p>
          <Link href="/join-as-freelancer" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0066FF]/15 border border-[#0066FF]/30 text-[#00D2FF] font-semibold text-sm hover:bg-[#0066FF]/25 transition-all">
            <Briefcase className="w-4 h-4" /> Join as a Freelancer <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Filters */}
      <section className="sticky top-0 z-20 bg-[#070A0B]/95 backdrop-blur border-b border-[#1A2426] py-4 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search professionals..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#0D1214] border border-[#1A2426] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-500" />
          </div>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 bg-[#0D1214] border border-[#1A2426] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF]">
            {categories.map(c => <option key={c} value={c}>{c === 'ALL' ? 'All Categories' : CAT_LABELS[c] || c}</option>)}
          </select>
          <input value={locationFilter} onChange={e => setLocationFilter(e.target.value)} placeholder="Filter by city..."
            className="px-4 py-2.5 bg-[#0D1214] border border-[#1A2426] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-500 w-36" />
          <div className="flex gap-1">
            {(['ALL', 'HOME', 'SALON'] as const).map(t => (
              <button key={t} onClick={() => setServiceType(t)}
                className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${serviceType === t ? 'bg-[#0066FF] text-white' : 'bg-[#0D1214] text-gray-400 border border-[#1A2426]'}`}>
                {t === 'HOME' ? <><Home className="w-3 h-3 inline mr-1" />Home</> : t === 'SALON' ? <><Store className="w-3 h-3 inline mr-1" />Salon</> : 'All'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="py-10 px-4 max-w-6xl mx-auto">
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-700" />
            <h3 className="text-lg font-bold text-white mb-2">No freelancers found</h3>
            <p className="text-gray-400 text-sm mb-6">Try adjusting your filters or be the first to join!</p>
            <Link href="/join-as-freelancer" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0066FF] text-white font-bold text-sm">
              Join as Freelancer <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            <p className="text-xs text-gray-500 mb-6">{filtered.length} verified professional{filtered.length !== 1 ? 's' : ''} available</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map(profile => (
                <div key={profile.id} className="bg-[#0D1214] border border-[#1A2426] rounded-2xl overflow-hidden hover:border-[#0066FF]/30 transition-all group">
                  {/* Portfolio preview */}
                  <div className="relative h-44 bg-[#12181A] overflow-hidden">
                    {profile.portfolioImages[0] ? (
                      <img src={profile.portfolioImages[0]} alt={profile.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Briefcase className="w-10 h-10 text-gray-700" />
                      </div>
                    )}
                    <div className="absolute bottom-3 left-3 flex gap-1">
                      {profile.homeService && <span className="text-[9px] bg-black/70 text-[#00D2FF] px-2 py-0.5 rounded-full flex items-center gap-1"><Home className="w-2.5 h-2.5" />Home</span>}
                      {profile.salonService && <span className="text-[9px] bg-black/70 text-emerald-400 px-2 py-0.5 rounded-full flex items-center gap-1"><Store className="w-2.5 h-2.5" />Salon</span>}
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex items-start gap-3 mb-3">
                      <img src={profile.profilePhoto || `https://i.pravatar.cc/48?img=${profile.id.charCodeAt(0)}`}
                        alt={profile.name} className="w-10 h-10 rounded-xl object-cover shrink-0 -mt-7 border-2 border-[#0D1214]" />
                      <div className="overflow-hidden">
                        <h3 className="text-sm font-bold text-white">{profile.name}</h3>
                        <p className="text-[10px] text-[#00D2FF]">{CAT_LABELS[profile.category]}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-gray-500 mb-2">
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        {profile.rating > 0 ? profile.rating.toFixed(1) : 'New'}
                        {profile.totalReviews > 0 && <span>({profile.totalReviews})</span>}
                      </span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{profile.city}</span>
                    </div>
                    <p className="text-xs text-gray-400 light:text-slate-500 line-clamp-2 mb-3">{profile.bio}</p>
                    <div className="flex flex-wrap gap-1 mb-4">
                      {profile.skills.slice(0, 3).map(s => <span key={s} className="text-[9px] bg-[#12181A] text-gray-400 px-2 py-0.5 rounded-full">{s}</span>)}
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white">{profile.priceRange || 'On Request'}</p>
                        <p className="text-[10px] text-gray-500">{profile.experience}</p>
                      </div>
                      <Link href="/salons" className="px-3 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold hover:bg-[#0055DD] transition-all">
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
