'use client';
import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { CMSGalleryItem } from '@/types/cms';
import { Plus, Edit2, Trash2, Eye, EyeOff, X, Check, Image } from 'lucide-react';

type FormData = Omit<CMSGalleryItem, 'id' | 'createdAt'>;
const EMPTY: FormData = { type: 'gallery', title: '', description: '', imageUrl: '', beforeImageUrl: '', afterImageUrl: '', category: 'haircut', tags: [], status: 'draft', sortOrder: 1 };

export default function CMSGalleryPage() {
  const { gallery, addGalleryItem, updateGalleryItem, deleteGalleryItem } = useCMS();
  const [form, setForm] = useState<FormData>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [showing, setShowing] = useState(false);
  const [tagsInput, setTagsInput] = useState('');
  const [filter, setFilter] = useState('all');

  const categories = ['all', 'haircut', 'beard', 'colour', 'salon', 'facial', 'barber'];
  const filtered = gallery.filter(g => filter === 'all' || g.category === filter);

  const openAdd = () => { setForm(EMPTY); setTagsInput(''); setEditing(null); setShowing(true); };
  const openEdit = (g: CMSGalleryItem) => { setForm(g); setTagsInput(g.tags.join(', ')); setEditing(g.id); setShowing(true); };
  const close = () => { setShowing(false); setEditing(null); };
  const handleSave = () => {
    const finalForm = { ...form, tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean) };
    if (editing) updateGalleryItem(editing, finalForm); else addGalleryItem(finalForm);
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Gallery Manager</h2>
          <p className="text-xs text-gray-400 mt-1">{gallery.filter(g => g.status === 'published').length} published · {gallery.length} total</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold hover:bg-[#0055DD]">
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${filter === cat ? 'bg-[#0066FF] text-white' : 'bg-[#0D1214] text-gray-400 border border-[#1A2426] hover:border-[#0066FF]/30'}`}>
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map(g => (
          <div key={g.id} className="bg-[#0D1214] border border-[#1A2426] rounded-2xl overflow-hidden group">
            <div className="relative h-40 overflow-hidden">
              {g.imageUrl ? (
                <img src={g.imageUrl} alt={g.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#12181A]">
                  <Image className="w-8 h-8 text-gray-600" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button onClick={() => updateGalleryItem(g.id, { status: g.status === 'published' ? 'draft' : 'published' })} className="p-2 rounded-lg bg-[#12181A] text-gray-300 hover:text-[#00D2FF]">
                  {g.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button onClick={() => openEdit(g)} className="p-2 rounded-lg bg-[#12181A] text-gray-300 hover:text-blue-400"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => deleteGalleryItem(g.id)} className="p-2 rounded-lg bg-[#12181A] text-gray-300 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button>
              </div>
              <span className={`absolute top-2 right-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${g.status === 'published' ? 'bg-emerald-400/90 text-white' : 'bg-gray-700/90 text-gray-300'}`}>{g.status}</span>
            </div>
            <div className="p-3">
              <p className="text-xs font-semibold text-white truncate">{g.title}</p>
              <p className="text-[10px] text-gray-500 capitalize">{g.category} · {g.type}</p>
            </div>
          </div>
        ))}
      </div>

      {showing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white">{editing ? 'Edit Gallery Item' : 'Add Gallery Item'}</h3>
              <button onClick={close} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              {[
                { label: 'Title', key: 'title' },
                { label: 'Image URL', key: 'imageUrl' },
                { label: 'Description', key: 'description' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-gray-400 mb-1">{f.label}</label>
                  <input value={(form as any)[f.key] || ''} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Type</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]">
                    <option value="gallery">Gallery</option>
                    <option value="before_after">Before & After</option>
                    <option value="portfolio">Portfolio</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Category</label>
                  <input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                </div>
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Tags</label>
                <input value={tagsInput} onChange={e => setTagsInput(e.target.value)} placeholder="fade, modern, texture"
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
