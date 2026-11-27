'use client';
import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { CMSPackage, CMSOffer } from '@/types/cms';
import { formatCurrencyINR } from '@/lib/utils';
import { Plus, Edit2, Trash2, Eye, EyeOff, Package, Tag, X, Check } from 'lucide-react';

export default function CMSPackagesPage() {
  const { packages, addPackage, updatePackage, deletePackage, offers, addOffer, updateOffer, deleteOffer } = useCMS();
  const [tab, setTab] = useState<'packages' | 'offers'>('packages');
  const [showing, setShowing] = useState(false);
  const [editingPkg, setEditingPkg] = useState<string | null>(null);
  const [editingOffer, setEditingOfferState] = useState<string | null>(null);
  const [pkgForm, setPkgForm] = useState<Omit<CMSPackage, 'id'>>({ name: '', description: '', price: 0, originalPrice: 0, services: [], durationMinutes: 60, imageUrl: '', badge: '', status: 'draft', sortOrder: 1 });
  const [offerForm, setOfferForm] = useState<Omit<CMSOffer, 'id' | 'createdAt'>>({ title: '', description: '', discountType: 'percentage', discountValue: 10, couponCode: '', validUntil: '', imageUrl: '', status: 'draft' });
  const [pkgServicesInput, setPkgServicesInput] = useState('');

  const openAddPkg = () => { setPkgForm({ name: '', description: '', price: 0, originalPrice: 0, services: [], durationMinutes: 60, imageUrl: '', badge: '', status: 'draft', sortOrder: 1 }); setPkgServicesInput(''); setEditingPkg(null); setShowing(true); };
  const openEditPkg = (p: CMSPackage) => { setPkgForm(p); setPkgServicesInput(p.services.join(', ')); setEditingPkg(p.id); setShowing(true); };
  const openAddOffer = () => { setOfferForm({ title: '', description: '', discountType: 'percentage', discountValue: 10, couponCode: '', validUntil: '', imageUrl: '', status: 'draft' }); setEditingOfferState(null); setShowing(true); };
  const openEditOffer = (o: CMSOffer) => { setOfferForm(o); setEditingOfferState(o.id); setShowing(true); };
  const close = () => { setShowing(false); setEditingPkg(null); setEditingOfferState(null); };

  const handleSavePkg = () => {
    const finalForm = { ...pkgForm, services: pkgServicesInput.split(',').map(s => s.trim()).filter(Boolean) };
    if (editingPkg) updatePackage(editingPkg, finalForm); else addPackage(finalForm);
    close();
  };
  const handleSaveOffer = () => {
    if (editingOffer) updateOffer(editingOffer, offerForm); else addOffer(offerForm);
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Packages & Offers</h2>
          <p className="text-xs text-gray-400 mt-1">Manage service bundles and promotional offers</p>
        </div>
        <button onClick={tab === 'packages' ? openAddPkg : openAddOffer} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold hover:bg-[#0055DD]">
          <Plus className="w-4 h-4" /> Add {tab === 'packages' ? 'Package' : 'Offer'}
        </button>
      </div>

      <div className="flex gap-2">
        {(['packages', 'offers'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${tab === t ? 'bg-[#0066FF] text-white' : 'bg-[#0D1214] text-gray-400 border border-[#1A2426]'}`}>
            {t === 'packages' ? <><Package className="w-3 h-3 inline mr-1" />Packages ({packages.length})</> : <><Tag className="w-3 h-3 inline mr-1" />Offers ({offers.length})</>}
          </button>
        ))}
      </div>

      {tab === 'packages' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {packages.map(pkg => (
            <div key={pkg.id} className="bg-[#0D1214] border border-[#1A2426] rounded-2xl overflow-hidden">
              {pkg.imageUrl && <img src={pkg.imageUrl} alt={pkg.name} className="w-full h-36 object-cover" />}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-bold text-white">{pkg.name}</h3>
                      {pkg.badge && <span className="text-[9px] font-bold bg-amber-400 text-black px-2 py-0.5 rounded-full">{pkg.badge}</span>}
                    </div>
                    <p className="text-xs text-gray-400 line-clamp-2">{pkg.description}</p>
                  </div>
                  <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${pkg.status === 'published' ? 'bg-emerald-400/15 text-emerald-400' : 'bg-gray-700/50 text-gray-400'}`}>{pkg.status}</span>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg font-bold text-white">{formatCurrencyINR(pkg.price)}</span>
                  <span className="text-xs text-gray-500 line-through">{formatCurrencyINR(pkg.originalPrice)}</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded-full">
                    {Math.round((1 - pkg.price / pkg.originalPrice) * 100)}% OFF
                  </span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => updatePackage(pkg.id, { status: pkg.status === 'published' ? 'draft' : 'published' })} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-[#00D2FF]">
                    {pkg.status === 'published' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => openEditPkg(pkg)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-blue-400"><Edit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => deletePackage(pkg.id)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'offers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers.map(offer => (
            <div key={offer.id} className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-bold text-white">{offer.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">{offer.description}</p>
                </div>
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${offer.status === 'published' ? 'bg-emerald-400/15 text-emerald-400' : 'bg-gray-700/50 text-gray-400'}`}>{offer.status}</span>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl font-black text-amber-400">
                  {offer.discountType === 'percentage' ? `${offer.discountValue}%` : formatCurrencyINR(offer.discountValue)} OFF
                </span>
              </div>
              <div className="bg-[#12181A] rounded-xl px-3 py-2 mb-3">
                <span className="text-xs font-mono font-bold text-[#00D2FF] tracking-widest">{offer.couponCode}</span>
              </div>
              <p className="text-[10px] text-gray-500 mb-3">Valid until: {offer.validUntil}</p>
              <div className="flex gap-2">
                <button onClick={() => updateOffer(offer.id, { status: offer.status === 'published' ? 'draft' : 'published' })} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-[#00D2FF]">
                  {offer.status === 'published' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button onClick={() => openEditOffer(offer)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-blue-400"><Edit2 className="w-3.5 h-3.5" /></button>
                <button onClick={() => deleteOffer(offer.id)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white">{editingPkg || editingOffer ? 'Edit' : 'Add'} {tab === 'packages' ? 'Package' : 'Offer'}</h3>
              <button onClick={close} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            {tab === 'packages' ? (
              <div className="space-y-3 text-xs">
                {[{ label: 'Package Name', key: 'name' }, { label: 'Badge Text', key: 'badge', placeholder: 'Most Popular' }, { label: 'Image URL', key: 'imageUrl' }].map(f => (
                  <div key={f.key}>
                    <label className="block text-gray-400 mb-1">{f.label}</label>
                    <input value={(pkgForm as any)[f.key] || ''} placeholder={f.placeholder} onChange={e => setPkgForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                  </div>
                ))}
                <div>
                  <label className="block text-gray-400 mb-1">Description</label>
                  <textarea value={pkgForm.description} onChange={e => setPkgForm(f => ({ ...f, description: e.target.value }))} rows={2}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF] resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[{ label: 'Price (₹)', key: 'price' }, { label: 'Original Price (₹)', key: 'originalPrice' }].map(f => (
                    <div key={f.key}>
                      <label className="block text-gray-400 mb-1">{f.label}</label>
                      <input type="number" value={(pkgForm as any)[f.key]} onChange={e => setPkgForm(prev => ({ ...prev, [f.key]: Number(e.target.value) }))}
                        className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Included Services (comma-separated)</label>
                  <input value={pkgServicesInput} onChange={e => setPkgServicesInput(e.target.value)} placeholder="Haircut, Beard Ritual, Facial"
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Status</label>
                  <select value={pkgForm.status} onChange={e => setPkgForm(f => ({ ...f, status: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]">
                    <option value="draft">Draft</option><option value="published">Published</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={handleSavePkg} className="flex-1 py-2.5 rounded-xl bg-[#0066FF] text-white font-bold flex items-center justify-center gap-2"><Check className="w-4 h-4" /> Save</button>
                  <button onClick={close} className="px-5 py-2.5 rounded-xl bg-[#12181A] text-gray-400 font-bold">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                {[{ label: 'Offer Title', key: 'title' }, { label: 'Coupon Code', key: 'couponCode' }, { label: 'Valid Until', key: 'validUntil', type: 'date' }].map(f => (
                  <div key={f.key}>
                    <label className="block text-gray-400 mb-1">{f.label}</label>
                    <input type={f.type || 'text'} value={(offerForm as any)[f.key] || ''} onChange={e => setOfferForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                  </div>
                ))}
                <div>
                  <label className="block text-gray-400 mb-1">Description</label>
                  <textarea value={offerForm.description} onChange={e => setOfferForm(f => ({ ...f, description: e.target.value }))} rows={2}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF] resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-400 mb-1">Discount Type</label>
                    <select value={offerForm.discountType} onChange={e => setOfferForm(f => ({ ...f, discountType: e.target.value as any }))}
                      className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]">
                      <option value="percentage">Percentage (%)</option><option value="fixed">Fixed (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-1">Discount Value</label>
                    <input type="number" value={offerForm.discountValue} onChange={e => setOfferForm(f => ({ ...f, discountValue: Number(e.target.value) }))}
                      className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Status</label>
                  <select value={offerForm.status} onChange={e => setOfferForm(f => ({ ...f, status: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]">
                    <option value="draft">Draft</option><option value="published">Published</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={handleSaveOffer} className="flex-1 py-2.5 rounded-xl bg-[#0066FF] text-white font-bold flex items-center justify-center gap-2"><Check className="w-4 h-4" /> Save</button>
                  <button onClick={close} className="px-5 py-2.5 rounded-xl bg-[#12181A] text-gray-400 font-bold">Cancel</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
