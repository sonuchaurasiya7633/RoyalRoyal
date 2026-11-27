'use client';

import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { CMSHero } from '@/types/cms';
import { Plus, Edit2, Trash2, Eye, EyeOff, Layers, Check, X } from 'lucide-react';

type FormData = Omit<CMSHero, 'id' | 'updatedAt'>;

const EMPTY: FormData = {
  headline: '',
  subheadline: '',
  ctaPrimaryText: 'Book Appointment',
  ctaPrimaryLink: '#booking',
  ctaSecondaryText: 'Explore Services',
  ctaSecondaryLink: '#services',
  backgroundType: 'animation',
  backgroundUrl: '',
  status: 'published',
  sortOrder: 1,
};

export default function CMSHeroesPage() {
  const { heroes, addHero, updateHero, deleteHero } = useCMS();
  const [showing, setShowing] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY);

  const openAdd = () => {
    setForm(EMPTY);
    setEditing(null);
    setShowing(true);
  };

  const openEdit = (hero: CMSHero) => {
    setForm(hero);
    setEditing(hero.id);
    setShowing(true);
  };

  const close = () => {
    setShowing(false);
    setEditing(null);
  };

  const handleSave = () => {
    if (editing) {
      updateHero(editing, form);
    } else {
      addHero(form);
    }
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Hero Banners Manager</h2>
          <p className="text-xs text-gray-400 mt-1">Configure homepage hero headlines, subtext, and call-to-action buttons</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold hover:bg-[#0055DD] transition-all"
        >
          <Plus className="w-4 h-4" /> Add Hero Banner
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {heroes.map((hero) => (
          <div key={hero.id} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${hero.status === 'published' ? 'bg-emerald-400/15 text-emerald-400' : 'bg-gray-700/50 text-gray-400'}`}>
                  {hero.status}
                </span>
                <h3 className="text-base font-serif font-bold text-white light:text-slate-900 mt-2">{hero.headline}</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => updateHero(hero.id, { status: hero.status === 'published' ? 'draft' : 'published' })}
                  className="p-1.5 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 hover:text-[#00D2FF]"
                  title="Toggle status"
                >
                  {hero.status === 'published' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button onClick={() => openEdit(hero)} className="p-1.5 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 hover:text-blue-400">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => deleteHero(hero.id)} className="p-1.5 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 hover:text-rose-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-xs text-gray-400 light:text-slate-600">{hero.subheadline}</p>

            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="px-2.5 py-1 rounded-lg bg-[#12181A] light:bg-slate-100 text-[#00D2FF]">
                Primary CTA: {hero.ctaPrimaryText} ({hero.ctaPrimaryLink})
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-300 light:text-slate-600">
                Secondary: {hero.ctaSecondaryText}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#12181A] light:bg-slate-100 text-amber-400 capitalize">
                Type: {hero.backgroundType}
              </span>
            </div>
          </div>
        ))}
      </div>

      {showing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white light:text-slate-900">{editing ? 'Edit Hero' : 'Add Hero'}</h3>
              <button onClick={close} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Headline</label>
                <input
                  value={form.headline}
                  onChange={e => setForm(f => ({ ...f, headline: e.target.value }))}
                  placeholder="Your Style. Your Identity."
                  className="w-full px-3 py-2 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Subheadline</label>
                <textarea
                  value={form.subheadline}
                  onChange={e => setForm(f => ({ ...f, subheadline: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF] resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Primary Button Text</label>
                  <input
                    value={form.ctaPrimaryText}
                    onChange={e => setForm(f => ({ ...f, ctaPrimaryText: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Primary Button Link</label>
                  <input
                    value={form.ctaPrimaryLink}
                    onChange={e => setForm(f => ({ ...f, ctaPrimaryLink: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Secondary Button Text</label>
                  <input
                    value={form.ctaSecondaryText}
                    onChange={e => setForm(f => ({ ...f, ctaSecondaryText: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Secondary Button Link</label>
                  <input
                    value={form.ctaSecondaryLink}
                    onChange={e => setForm(f => ({ ...f, ctaSecondaryLink: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Background Type</label>
                  <select
                    value={form.backgroundType}
                    onChange={e => setForm(f => ({ ...f, backgroundType: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]"
                  >
                    <option value="animation">Geometric Canvas Animation</option>
                    <option value="image">Static Image</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-300 rounded-xl text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF]"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-3">
                <button
                  onClick={handleSave}
                  className="flex-1 py-2.5 rounded-xl bg-[#0066FF] text-white font-bold flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" /> Save Banner
                </button>
                <button onClick={close} className="px-5 py-2.5 rounded-xl bg-[#12181A] text-gray-400 font-bold">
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
