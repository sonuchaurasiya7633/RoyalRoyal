'use client';
import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { CMSFAQ } from '@/types/cms';
import { Plus, Edit2, Trash2, ChevronDown, X, Check } from 'lucide-react';

type FormData = Omit<CMSFAQ, 'id'>;
const EMPTY: FormData = { question: '', answer: '', category: 'general', status: 'draft', sortOrder: 1 };

export default function CMSFAQsPage() {
  const { faqs, addFAQ, updateFAQ, deleteFAQ } = useCMS();
  const [form, setForm] = useState<FormData>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [showing, setShowing] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setShowing(true); };
  const openEdit = (f: CMSFAQ) => { setForm(f); setEditing(f.id); setShowing(true); };
  const close = () => { setShowing(false); setEditing(null); };
  const handleSave = () => {
    if (editing) updateFAQ(editing, form); else addFAQ(form);
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">FAQ Manager</h2>
          <p className="text-xs text-gray-400 mt-1">{faqs.filter(f => f.status === 'published').length} published · {faqs.length} total</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold hover:bg-[#0055DD]">
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      <div className="space-y-3">
        {faqs.map(faq => (
          <div key={faq.id} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-xl overflow-hidden">
            <div className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}>
              <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${faq.status === 'published' ? 'bg-emerald-400/15 text-emerald-400' : 'bg-gray-700/50 text-gray-400'}`}>{faq.status}</span>
              <p className="flex-1 text-sm font-semibold text-white light:text-slate-900">{faq.question}</p>
              <div className="flex items-center gap-2">
                <button onClick={e => { e.stopPropagation(); openEdit(faq); }} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-blue-400"><Edit2 className="w-3.5 h-3.5" /></button>
                <button onClick={e => { e.stopPropagation(); deleteFAQ(faq.id); }} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${openFaq === faq.id ? 'rotate-180' : ''}`} />
              </div>
            </div>
            {openFaq === faq.id && (
              <div className="px-4 pb-4 text-xs text-gray-300 light:text-slate-600 border-t border-[#1A2426] light:border-slate-100 pt-3">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>

      {showing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white">{editing ? 'Edit FAQ' : 'Add FAQ'}</h3>
              <button onClick={close} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Question</label>
                <input value={form.question} onChange={e => setForm(f => ({ ...f, question: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Answer</label>
                <textarea value={form.answer} onChange={e => setForm(f => ({ ...f, answer: e.target.value }))} rows={4}
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF] resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Category</label>
                  <input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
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
