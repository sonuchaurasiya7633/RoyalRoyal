'use client';
import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { CMSTestimonial } from '@/types/cms';
import { Plus, Edit2, Trash2, Eye, EyeOff, Star, X, Check } from 'lucide-react';

type FormData = Omit<CMSTestimonial, 'id' | 'createdAt'>;
const EMPTY: FormData = { customerName: '', customerAvatar: '', rating: 5, review: '', serviceReceived: '', status: 'draft', sortOrder: 1 };

export default function CMSTestimonialsPage() {
  const { testimonials, addTestimonial, updateTestimonial, deleteTestimonial } = useCMS();
  const [form, setForm] = useState<FormData>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [showing, setShowing] = useState(false);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setShowing(true); };
  const openEdit = (t: CMSTestimonial) => { setForm(t); setEditing(t.id); setShowing(true); };
  const close = () => { setShowing(false); setEditing(null); };
  const handleSave = () => {
    if (editing) updateTestimonial(editing, form); else addTestimonial(form);
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Testimonials Manager</h2>
          <p className="text-xs text-gray-400 mt-1">{testimonials.filter(t => t.status === 'published').length} published · {testimonials.length} total</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold hover:bg-[#0055DD]">
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {testimonials.map(t => (
          <div key={t.id} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <img src={t.customerAvatar || `https://i.pravatar.cc/40?img=${t.id}`} alt={t.customerName} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <p className="text-xs font-bold text-white light:text-slate-900">{t.customerName}</p>
                  <div className="flex gap-0.5 mt-0.5">{[1,2,3,4,5].map(s => <Star key={s} className={`w-3 h-3 ${s <= t.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}`} />)}</div>
                </div>
              </div>
              <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${t.status === 'published' ? 'bg-emerald-400/15 text-emerald-400' : 'bg-gray-700/50 text-gray-400'}`}>{t.status}</span>
            </div>
            <p className="text-xs text-gray-300 light:text-slate-600 italic mb-3 line-clamp-3">"{t.review}"</p>
            <p className="text-[10px] text-gray-500 mb-3">Service: {t.serviceReceived}</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => updateTestimonial(t.id, { status: t.status === 'published' ? 'draft' : 'published' })} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-[#00D2FF]">
                {t.status === 'published' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
              <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-blue-400"><Edit2 className="w-3.5 h-3.5" /></button>
              <button onClick={() => deleteTestimonial(t.id)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {showing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white">{editing ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
              <button onClick={close} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              {[
                { label: 'Customer Name', key: 'customerName' },
                { label: 'Avatar URL', key: 'customerAvatar' },
                { label: 'Service Received', key: 'serviceReceived' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-gray-400 mb-1">{f.label}</label>
                  <input value={(form as any)[f.key] || ''} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                </div>
              ))}
              <div>
                <label className="block text-gray-400 mb-1">Rating (1-5)</label>
                <input type="number" min={1} max={5} value={form.rating} onChange={e => setForm(f => ({ ...f, rating: Number(e.target.value) }))}
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Review Text</label>
                <textarea value={form.review} onChange={e => setForm(f => ({ ...f, review: e.target.value }))} rows={3}
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF] resize-none" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className="flex-1 py-2.5 rounded-xl bg-[#0066FF] text-white font-bold flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" /> Save
                </button>
                <button onClick={close} className="px-5 py-2.5 rounded-xl bg-[#12181A] text-gray-400 font-bold">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
