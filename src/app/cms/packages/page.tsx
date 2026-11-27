'use client';

import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { useToast } from '@/context/ToastContext';
import { 
  Boxes, Plus, Sparkles, Check, Trash2, Edit2, 
  DollarSign, Clock, ShieldCheck
} from 'lucide-react';
import { formatCurrencyINR } from '@/lib/utils';
import { CMSPackage } from '@/types/cms';

export default function CMSPackagesPage() {
  const { packages, addPackage, updatePackage, deletePackage } = useCMS();
  const toast = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPkg, setNewPkg] = useState({
    name: '',
    price: 999,
    originalPrice: 1400,
    durationMinutes: 60,
    servicesStr: 'Haircut, Beard Trim, Scalp Massage',
    description: '',
    badge: 'Trending Combo'
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkg.name.trim()) {
      toast.validation('Please check your inputs.', 'Please enter the package name.');
      return;
    }

    addPackage({
      name: newPkg.name,
      description: newPkg.description || 'Curated luxury salon package combining our premier styling and therapy treatments.',
      price: Number(newPkg.price),
      originalPrice: Number(newPkg.originalPrice),
      durationMinutes: Number(newPkg.durationMinutes),
      services: newPkg.servicesStr.split(',').map(s => s.trim()).filter(Boolean),
      imageUrl: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=800',
      badge: newPkg.badge,
      status: 'published',
      sortOrder: packages.length + 1
    });

    setIsModalOpen(false);
    setNewPkg({
      name: '',
      price: 999,
      originalPrice: 1400,
      durationMinutes: 60,
      servicesStr: 'Haircut, Beard Trim, Scalp Massage',
      description: '',
      badge: 'Trending Combo'
    });
    toast.publish('Published successfully!', 'New package is now available on the public website.');
  };

  const handleToggle = (pkg: CMSPackage) => {
    const nextStatus = pkg.status === 'published' ? 'draft' : 'published';
    updatePackage(pkg.id, { status: nextStatus });
    if (nextStatus === 'published') {
      toast.publish('Published successfully!', `"${pkg.name}" is now live on the public website.`);
    } else {
      toast.success('Draft saved successfully', `"${pkg.name}" set to draft (hidden from website).`);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this package permanently from MongoDB?')) {
      deletePackage(id);
      toast.delete('Deleted successfully!', 'The selected package has been removed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <Boxes className="w-6 h-6 text-amber-500" /> Salon Packages & Grooming Combos
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              MongoDB Atlas Synced
            </span>
          </div>
          <p className="text-neutral-500 text-sm mt-1">Configure multi-service rituals, bundled discounts and festive grooming packages</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create Package
        </button>
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {packages.map(pkg => {
          const isPublished = pkg.status === 'published' || (pkg as any).isActive === true;
          const serviceList = pkg.services || (pkg as any).includedServices || [];

          return (
            <div
              key={pkg.id}
              className={`bg-white dark:bg-[#161616] rounded-2xl border overflow-hidden shadow-sm flex flex-col justify-between transition-all ${
                isPublished ? 'border-neutral-200 dark:border-neutral-800 hover:border-amber-500/50' : 'border-dashed border-neutral-300 dark:border-neutral-700 opacity-60'
              }`}
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    {pkg.badge || 'Package'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleToggle(pkg)}
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                        isPublished ? 'bg-emerald-500/10 text-emerald-500' : 'bg-neutral-800 text-neutral-400'
                      }`}
                    >
                      {isPublished ? 'Live' : 'Hidden'}
                    </button>
                    <button
                      onClick={() => handleDelete(pkg.id)}
                      className="p-1 text-neutral-400 hover:text-rose-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-lg text-neutral-900 dark:text-white mb-1">{pkg.name}</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-2">
                    {pkg.description}
                  </p>
                </div>

                <div className="flex items-baseline gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                  <span className="text-2xl font-black text-neutral-900 dark:text-white">
                    {formatCurrencyINR(pkg.price)}
                  </span>
                  {pkg.originalPrice && (
                    <span className="text-xs text-neutral-400 line-through">
                      {formatCurrencyINR(pkg.originalPrice)}
                    </span>
                  )}
                  <span className="text-xs text-neutral-400 ml-auto flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {pkg.durationMinutes}m
                  </span>
                </div>

                <div className="space-y-1.5 pt-2">
                  <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Included Services:</p>
                  <ul className="space-y-1">
                    {serviceList.map((svc: string, i: number) => (
                      <li key={i} className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                        <span>{svc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1c1c1c] w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">Create Package</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Package Name</label>
                <input
                  type="text"
                  required
                  value={newPkg.name}
                  onChange={e => setNewPkg({ ...newPkg, name: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Package Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={newPkg.price}
                    onChange={e => setNewPkg({ ...newPkg, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    value={newPkg.originalPrice}
                    onChange={e => setNewPkg({ ...newPkg, originalPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    value={newPkg.durationMinutes}
                    onChange={e => setNewPkg({ ...newPkg, durationMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Badge Tag</label>
                <input
                  type="text"
                  value={newPkg.badge}
                  onChange={e => setNewPkg({ ...newPkg, badge: e.target.value })}
                  placeholder="e.g. Wedding Special, VIP Groom"
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Included Services (Comma Separated)</label>
                <input
                  type="text"
                  required
                  value={newPkg.servicesStr}
                  onChange={e => setNewPkg({ ...newPkg, servicesStr: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newPkg.description}
                  onChange={e => setNewPkg({ ...newPkg, description: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-xs"
                >
                  Save to Database
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
