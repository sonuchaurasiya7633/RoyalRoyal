'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Users, UserCheck, Shield, Store, Search, Filter,
  Mail, Phone, Calendar, UserX, AlertCircle
} from 'lucide-react';

export default function SuperAdminUsersPage() {
  const { users } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('ALL');

  let filtered = users;

  if (filterRole !== 'ALL') {
    filtered = filtered.filter(u => u.role === filterRole);
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(u =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone && u.phone.includes(q))
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-wider">Authentication & Role Governance</span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Accounts, Roles & Permissions</h1>
          <p className="text-xs text-gray-400 mt-1">Supervise customer accounts, shop admin manager credentials, and super admin privileges.</p>
        </div>

        <div className="flex items-center gap-2 bg-[#12181A] px-3.5 py-2 rounded-xl border border-[#202E33] text-xs">
          <span className="text-gray-400">Total Accounts:</span>
          <strong className="text-[#D4AF37] font-bold">{users.length}</strong>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#12181A] border border-[#202E33] p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {['ALL', 'CUSTOMER', 'SHOP_ADMIN', 'SUPER_ADMIN'].map(tab => (
            <button
              key={tab}
              onClick={() => setFilterRole(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterRole === tab
                  ? 'bg-[#D4AF37] text-black font-bold shadow-md shadow-[#D4AF37]/20'
                  : 'bg-[#0B0F10] border border-[#202E33] text-gray-400 hover:text-white'
              }`}
            >
              {tab.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Accounts List */}
      <div className="space-y-3">
        {filtered.map(user => (
          <div
            key={user.id}
            className="bg-[#12181A] border border-[#202E33] hover:border-[#D4AF37]/30 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#0B0F10] border border-[#202E33] flex items-center justify-center text-sm font-bold text-[#D4AF37] shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-white">{user.name}</h4>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                    user.role === 'SUPER_ADMIN' ? 'bg-amber-950 border-[#D4AF37] text-[#D4AF37]' :
                    user.role === 'SHOP_ADMIN' ? 'bg-emerald-950 border-emerald-500 text-emerald-300' :
                    'bg-blue-950 border-blue-500 text-blue-300'
                  }`}>
                    {user.role}
                  </span>
                </div>
                <div className="text-xs text-gray-400 flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-gray-500" /> {user.email}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-gray-500" /> {user.phone || 'N/A'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-center">
              <span className="text-[11px] text-gray-500">
                Created: {new Date(user.createdAt).toLocaleDateString()}
              </span>
              <span className="text-xs px-2.5 py-1 rounded-lg bg-[#0B0F10] border border-[#202E33] text-emerald-400 font-semibold">
                Active & Verified
              </span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
