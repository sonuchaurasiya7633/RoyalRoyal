'use client';

import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { CMSService } from '@/types/cms';
import { formatCurrencyINR } from '@/lib/utils';
import { Plus, Edit2, Trash2, Eye, EyeOff, Search, Check, X } from 'lucide-react';

const CATEGORIES = ['cat-1','cat-2','cat-3','cat-4','cat-5','cat-6'];
const CATEGORY_NAMES: Record<string, string> = {
  'cat-1': 'Hair Styling', 'cat-2': 'Beard Grooming', 'cat-3': 'Skin Care',
  'cat-4': 'Hair Coloring', 'cat-5': 'Head & Body Massage', 'cat-6': 'Manicure & Pedicure',
};

type FormData = Omit<CMSService, 'id' | 'createdAt' | 'updatedAt'>;

const EMPTY_FORM: FormData = {
  name: '', categoryId: 'cat-1', description: '', shortDescription: '', price: 0,
  discountedPrice: undefined, durationMinutes: 30, imageUrl: '', tags: [], status: 'draft', sortOrder: 1,
};

export default function CMSServicesPage() {
  const { cmsServices, addCMSService, updateCMSService, deleteCMSService } = useCMS();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [showing, setShowing] = useState(false);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [tagsInput, setTagsInput] = useState('');

  const filtered = cmsServices.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.description.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setForm(EMPTY_FORM); setTagsInput(''); setEditing(null); setShowing(true); };
  const openEdit = (svc: CMSService) => { setForm(svc); setTagsInput(svc.tags.join(', ')); setEditing(svc.id); setShowing(true); };
  const close = () => { setShowing(false); setEditing(null); };

  const handleSave = () => {
    const finalForm = { ...form, tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean) };
    if (editing) { updateCMSService(editing, finalForm); }
    else { addCMSService(finalForm); }
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Services Manager</h2>
          <p className="text-xs text-gray-400 mt-1">{cmsServices.filter(s => s.status === 'published').length} published · {cmsServices.length} total</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold hover:bg-[#0055DD] transition-all">
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search services..."
          className="w-full pl-10 pr-4 py-3 bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-xl text-sm text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF] placeholder:text-gray-500" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(svc => (
          <div key={svc.id} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl overflow-hidden">
            {svc.imageUrl && (
              <div className="h-36 overflow-hidden">
                <img src={svc.imageUrl} alt={svc.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-sm font-bold text-white light:text-slate-900">{svc.name}</h3>
                  <p className="text-[10px] text-gray-500 mt-0.5">{CATEGORY_NAMES[svc.categoryId] || svc.categoryId}</p>
                </div>
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${svc.status === 'published' ? 'bg-emerald-400/15 text-emerald-400' : 'bg-gray-700/50 text-gray-400'}`}>
                  {svc.status}
                </span>
              </div>
              <p className="text-xs text-gray-400 light:text-slate-500 mb-3 line-clamp-2">{svc.shortDescription}</p>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-white light:text-slate-900">{formatCurrencyINR(svc.price)}</span>
                  {svc.discountedPrice && <span className="text-xs text-gray-500 line-through ml-2">{formatCurrencyINR(svc.discountedPrice)}</span>}
                  <span className="text-[10px] text-gray-500 ml-2">· {svc.durationMinutes}min</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => updateCMSService(svc.id, { status: svc.status === 'published' ? 'draft' : 'published' })}
                    className="p-1.5 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 hover:text-[#00D2FF]">
                    {svc.status === 'published' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => openEdit(svc)} className="p-1.5 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 hover:text-blue-400">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteCMSService(svc.id)} className="p-1.5 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 hover:text-rose-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {showing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-bold text-white light:text-slate-900">{editing ? 'Edit Service' : 'Add New Service'}</h3>
              <button onClick={close} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-4 text-xs">
              {[
                { label: 'Service Name', key: 'name', type: 'text', placeholder: 'e.g. Precision Haircut & Style' },
                { label: 'Price (₹)', key: 'price', type: 'number', placeholder: '1200' },
                { label: 'Duration (minutes)', key: 'durationMinutes', type: 'number', placeholder: '60' },
                { label: 'Image URL', key: 'imageUrl', type: 'text', placeholder: 'https://...' },
              ].map(field => (
                <div key={field.key}>
                  <label className="block text-gray-400 light:text-slate-600 mb-1 font-semibold">{field.label}</label>
                  <input
                    type={field.type}
                    value={(form as any)[field.key] || ''}
                    onChange={e => setForm(f => ({ ...f, [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2.5 bg-[#12181A] light:bg-slate-50 border border-[#202E33] light:border-slate-200 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600"
                  />
                </div>
              ))}
              <div>
                <label className="block text-gray-400 light:text-slate-600 mb-1 font-semibold">Category</label>
                <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-[#12181A] light:bg-slate-50 border border-[#202E33] light:border-slate-200 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]">
                  {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_NAMES[c]}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-gray-400 light:text-slate-600 mb-1 font-semibold">Short Description</label>
                <input value={form.shortDescription} onChange={e => setForm(f => ({ ...f, shortDescription: e.target.value }))}
                  placeholder="One-line summary"
                  className="w-full px-3 py-2.5 bg-[#12181A] light:bg-slate-50 border border-[#202E33] light:border-slate-200 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600" />
              </div>
              <div>
                <label className="block text-gray-400 light:text-slate-600 mb-1 font-semibold">Full Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                  placeholder="Detailed description..."
                  className="w-full px-3 py-2.5 bg-[#12181A] light:bg-slate-50 border border-[#202E33] light:border-slate-200 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600 resize-none" />
              </div>
              <div>
                <label className="block text-gray-400 light:text-slate-600 mb-1 font-semibold">Tags (comma-separated)</label>
                <input value={tagsInput} onChange={e => setTagsInput(e.target.value)} placeholder="e.g. haircut, fade, popular"
                  className="w-full px-3 py-2.5 bg-[#12181A] light:bg-slate-50 border border-[#202E33] light:border-slate-200 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600" />
              </div>
              <div>
                <label className="block text-gray-400 light:text-slate-600 mb-1 font-semibold">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}
                  className="w-full px-3 py-2.5 bg-[#12181A] light:bg-slate-50 border border-[#202E33] light:border-slate-200 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className="flex-1 py-3 rounded-xl bg-[#0066FF] text-white font-bold text-xs hover:bg-[#0055DD] transition-all flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" /> Save Service
                </button>
                <button onClick={close} className="px-6 py-3 rounded-xl bg-[#12181A] text-gray-400 font-bold text-xs hover:text-white transition-all">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
