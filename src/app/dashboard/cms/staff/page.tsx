'use client';
import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { CMSStaffProfile } from '@/types/cms';
import { Plus, Edit2, Trash2, Eye, EyeOff, Star, X, Check } from 'lucide-react';

type FormData = Omit<CMSStaffProfile, 'id'>;
const EMPTY: FormData = { name: '', role: '', bio: '', imageUrl: '', specializations: [], experience: '', rating: 5, status: 'draft', sortOrder: 1 };

export default function CMSStaffPage() {
  const { staffProfiles, addStaff, updateStaff, deleteStaff } = useCMS();
  const [form, setForm] = useState<FormData>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [showing, setShowing] = useState(false);
  const [specInput, setSpecInput] = useState('');

  const openAdd = () => { setForm(EMPTY); setSpecInput(''); setEditing(null); setShowing(true); };
  const openEdit = (s: CMSStaffProfile) => { setForm(s); setSpecInput(s.specializations.join(', ')); setEditing(s.id); setShowing(true); };
  const close = () => { setShowing(false); setEditing(null); };
  const handleSave = () => {
    const finalForm = { ...form, specializations: specInput.split(',').map(s => s.trim()).filter(Boolean) };
    if (editing) updateStaff(editing, finalForm); else addStaff(finalForm);
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Staff Profiles</h2>
          <p className="text-xs text-gray-400 mt-1">{staffProfiles.filter(s => s.status === 'published').length} published</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold hover:bg-[#0055DD]">
          <Plus className="w-4 h-4" /> Add Staff
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staffProfiles.map(staff => (
          <div key={staff.id} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-5 text-center">
            <div className="relative inline-block mb-3">
              <img src={staff.imageUrl || `https://i.pravatar.cc/80?img=${staff.id}`} alt={staff.name} className="w-20 h-20 rounded-2xl object-cover mx-auto" />
              <span className={`absolute -top-1 -right-1 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${staff.status === 'published' ? 'bg-emerald-400 text-white' : 'bg-gray-700 text-gray-300'}`}>{staff.status === 'published' ? '✓' : '·'}</span>
            </div>
            <h3 className="text-sm font-bold text-white light:text-slate-900">{staff.name}</h3>
            <p className="text-[10px] text-[#00D2FF] font-semibold uppercase tracking-wide mb-1">{staff.role}</p>
            <div className="flex justify-center gap-0.5 mb-2">{[1,2,3,4,5].map(s => <Star key={s} className={`w-3 h-3 ${s <= staff.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}`} />)}</div>
            <p className="text-xs text-gray-400 light:text-slate-500 mb-3 line-clamp-2">{staff.bio}</p>
            <div className="flex flex-wrap gap-1 justify-center mb-4">
              {staff.specializations.slice(0,3).map(sp => (
                <span key={sp} className="text-[9px] font-semibold bg-[#12181A] light:bg-slate-100 text-gray-400 light:text-slate-500 px-2 py-0.5 rounded-full">{sp}</span>
              ))}
            </div>
            <div className="flex justify-center gap-2">
              <button onClick={() => updateStaff(staff.id, { status: staff.status === 'published' ? 'draft' : 'published' })} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-[#00D2FF]">
                {staff.status === 'published' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
              <button onClick={() => openEdit(staff)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-blue-400"><Edit2 className="w-3.5 h-3.5" /></button>
              <button onClick={() => deleteStaff(staff.id)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {showing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white">{editing ? 'Edit Staff' : 'Add Staff'}</h3>
              <button onClick={close} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              {[
                { label: 'Full Name', key: 'name' },
                { label: 'Role / Title', key: 'role' },
                { label: 'Photo URL', key: 'imageUrl' },
                { label: 'Experience', key: 'experience', placeholder: '10+ years' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-gray-400 mb-1">{f.label}</label>
                  <input value={(form as any)[f.key] || ''} placeholder={f.placeholder} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                </div>
              ))}
              <div>
                <label className="block text-gray-400 mb-1">Bio</label>
                <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} rows={3}
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF] resize-none" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Specializations (comma-separated)</label>
                <input value={specInput} onChange={e => setSpecInput(e.target.value)} placeholder="Fade, Beard, Colour"
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Rating (1-5)</label>
                  <input type="number" min={1} max={5} value={form.rating} onChange={e => setForm(f => ({ ...f, rating: Number(e.target.value) }))}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className="flex-1 py-2.5 rounded-xl bg-[#0066FF] text-white font-bold flex items-center justify-center gap-2"><Check className="w-4 h-4" /> Save</button>
                <button onClick={close} className="px-5 py-2.5 rounded-xl bg-[#12181A] text-gray-400 font-bold">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
