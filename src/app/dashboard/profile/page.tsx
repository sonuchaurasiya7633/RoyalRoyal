'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { User, Phone, Mail, Shield, Save, Check } from 'lucide-react';

export default function DashboardProfilePage() {
  const { currentUser } = useApp();
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email] = useState(currentUser?.email || '');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Profile Settings</h2>
        <p className="text-xs text-gray-400 mt-1">Manage your account profile information and communication details</p>
      </div>

      <form onSubmit={handleSave} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#00D2FF] to-[#0066FF] flex items-center justify-center text-white text-xl font-bold">
            {currentUser?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <h3 className="text-base font-bold text-white light:text-slate-900">{currentUser?.name || 'User'}</h3>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0066FF]/20 text-[#00D2FF]">
              {currentUser?.role || 'CUSTOMER'}
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 light:text-slate-600 mb-1">Full Name</label>
          <div className="relative">
            <User className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-[#12181A] light:bg-slate-50 border border-[#202E33] light:border-slate-300 rounded-xl text-sm text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 light:text-slate-600 mb-1">Email Address (Read-only)</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
            <input
              type="email"
              value={email}
              disabled
              className="w-full pl-9 pr-3 py-2.5 bg-[#162024]/60 light:bg-slate-100 border border-[#202E33] light:border-slate-300 rounded-xl text-sm text-gray-400 light:text-slate-500 cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 light:text-slate-600 mb-1">Phone Number</label>
          <div className="relative">
            <Phone className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-[#12181A] light:bg-slate-50 border border-[#202E33] light:border-slate-300 rounded-xl text-sm text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0055DD] text-white text-xs font-bold transition-all"
          >
            {saved ? <Check className="w-4 h-4 text-white" /> : <Save className="w-4 h-4" />}
            {saved ? 'Changes Saved!' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
