'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useCMS } from '@/context/CMSContext';
import { FreelancerProfile } from '@/types/cms';
import { Search, Star, MapPin, Briefcase, Eye } from 'lucide-react';

const CAT_LABELS: Record<string, string> = {
  HAIRSTYLIST: 'Hairstylist', BARBER: 'Barber', MAKEUP_ARTIST: 'Makeup Artist',
  BRIDAL_MAKEUP_ARTIST: 'Bridal Specialist', BEAUTICIAN: 'Beautician', NAIL_ARTIST: 'Nail Artist',
  HAIR_COLOR_SPECIALIST: 'Colour Specialist', SKINCARE_PROFESSIONAL: 'Skincare Pro', GROOMING_SPECIALIST: 'Grooming Expert',
};

export default function FreelancerProfilesPage() {
  const { freelancerProfiles, updateFreelancerProfile } = useCMS();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');

  const filtered = freelancerProfiles.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.city.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'ALL' || (filter === 'ACTIVE' ? p.isActive : !p.isActive);
    return matchSearch && matchFilter;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Active Freelancer Profiles</h2>
        <p className="text-xs text-gray-400 mt-1">{freelancerProfiles.filter(p => p.isActive).length} active · {freelancerProfiles.length} total profiles</p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or city..."
            className="w-full pl-10 pr-4 py-3 bg-[#0D1214] border border-[#1A2426] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-500" />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="px-4 py-3 bg-[#0D1214] border border-[#1A2426] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF]">
          <option value="ALL">All</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Suspended</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-12 text-center text-gray-500">
          <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No freelancer profiles yet.</p>
          <p className="text-xs mt-1">Approve applications to create profiles.</p>
          <Link href="/dashboard/freelancers" className="inline-flex mt-4 px-4 py-2 rounded-xl bg-[#0066FF]/15 text-[#00D2FF] text-xs font-bold">View Applications</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(profile => (
            <div key={profile.id} className="bg-[#0D1214] border border-[#1A2426] rounded-2xl overflow-hidden">
              {profile.portfolioImages[0] && (
                <div className="h-32 overflow-hidden">
                  <img src={profile.portfolioImages[0]} alt={profile.name} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start gap-3 mb-3">
                  <img src={profile.profilePhoto || `https://i.pravatar.cc/48?img=${profile.id.charCodeAt(0)}`}
                    alt={profile.name} className="w-12 h-12 rounded-xl object-cover shrink-0 -mt-8 border-2 border-[#0D1214]" />
                  <div className="overflow-hidden pt-0">
                    <h3 className="text-sm font-bold text-white">{profile.name}</h3>
                    <p className="text-[10px] text-[#00D2FF] font-semibold">{CAT_LABELS[profile.category]}</p>
                  </div>
                  <span className={`ml-auto text-[9px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${profile.isActive ? 'bg-emerald-400/15 text-emerald-400' : 'bg-gray-700/50 text-gray-400'}`}>
                    {profile.isActive ? 'Active' : 'Suspended'}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[10px] text-gray-500 mb-3">
                  <span className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-400" />{profile.rating || 'New'}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{profile.city}</span>
                  <span>{profile.priceRange}</span>
                </div>
                <div className="flex flex-wrap gap-1 mb-4">
                  {profile.skills.slice(0, 3).map(s => <span key={s} className="text-[9px] bg-[#12181A] text-gray-400 px-2 py-0.5 rounded-full">{s}</span>)}
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="bg-[#12181A] rounded-xl px-3 py-2">
                    <p className="text-gray-500">Commission</p>
                    <p className="text-white font-bold">{profile.commissionRate}%</p>
                  </div>
                  <div className="bg-[#12181A] rounded-xl px-3 py-2">
                    <p className="text-gray-500">Reviews</p>
                    <p className="text-white font-bold">{profile.totalReviews}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => updateFreelancerProfile(profile.id, { isActive: !profile.isActive })}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${profile.isActive ? 'bg-red-900/20 text-red-400 hover:bg-red-900/30' : 'bg-emerald-400/15 text-emerald-400 hover:bg-emerald-400/25'}`}
                  >
                    {profile.isActive ? 'Suspend' : 'Re-Activate'}
                  </button>
                  <Link href="/freelancers" className="p-2 rounded-xl bg-[#12181A] text-gray-400 hover:text-[#00D2FF]">
                    <Eye className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
