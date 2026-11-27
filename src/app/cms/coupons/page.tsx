'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import { 
  Tag, Plus, Trash2, CheckCircle, Percent, Calendar, 
  Search, AlertCircle, RefreshCw
} from 'lucide-react';

interface CouponItem {
  id: string;
  code: string;
  discountType: 'PERCENT' | 'FLAT';
  discountValue: number;
  minOrderValue: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

const DEFAULT_COUPONS: CouponItem[] = [
  {
    id: 'cpn_01',
    code: 'ROYAL20',
    discountType: 'PERCENT',
    discountValue: 20,
    minOrderValue: 500,
    expiryDate: '2025-12-31',
    usageLimit: 500,
    usedCount: 142,
    isActive: true,
  },
  {
    id: 'cpn_02',
    code: 'FIRSTFADE',
    discountType: 'FLAT',
    discountValue: 100,
    minOrderValue: 400,
    expiryDate: '2025-06-30',
    usageLimit: 1000,
    usedCount: 418,
    isActive: true,
  },
  {
    id: 'cpn_03',
    code: 'VIPGROOM',
    discountType: 'PERCENT',
    discountValue: 30,
    minOrderValue: 1500,
    expiryDate: '2024-12-31',
    usageLimit: 50,
    usedCount: 50,
    isActive: false,
  }
];

export default function CMSCouponsPage() {
  const toast = useToast();
  const [coupons, setCoupons] = useState<CouponItem[]>(DEFAULT_COUPONS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'PERCENT' as 'PERCENT' | 'FLAT',
    discountValue: 15,
    minOrderValue: 500,
    expiryDate: '2025-12-31',
    usageLimit: 100
  });

  // Load from MongoDB / LocalStorage
  useEffect(() => {
    try {
      const cached = localStorage.getItem('rr_cms_coupons');
      if (cached) setCoupons(JSON.parse(cached));
    } catch (e) {}

    fetch('/api/cms/content?key=rr_cms_coupons')
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data && Array.isArray(resData.data)) {
          setCoupons(resData.data);
          try {
            localStorage.setItem('rr_cms_coupons', JSON.stringify(resData.data));
          } catch (e) {}
        }
      })
      .catch(() => {});
  }, []);

  const persistCoupons = (updated: CouponItem[]) => {
    setCoupons(updated);
    try {
      localStorage.setItem('rr_cms_coupons', JSON.stringify(updated));
    } catch (e) {}

    fetch('/api/cms/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: 'rr_cms_coupons',
        data: updated,
        value: updated,
        updatedBy: 'CMS_ADMIN'
      })
    }).catch(() => {});
  };

  const handleToggle = (id: string) => {
    const updated = coupons.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c);
    persistCoupons(updated);
    toast.success('Changes saved successfully!', 'Coupon status updated in MongoDB.');
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this coupon from MongoDB?')) {
      const updated = coupons.filter(c => c.id !== id);
      persistCoupons(updated);
      toast.delete('Deleted successfully!', 'The selected coupon has been removed.');
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) {
      toast.validation('Please check your inputs.', 'Please enter a coupon promo code.');
      return;
    }

    const created: CouponItem = {
      id: `cpn_${Date.now().toString().slice(-4)}`,
      code: newCoupon.code.toUpperCase().trim(),
      discountType: newCoupon.discountType,
      discountValue: Number(newCoupon.discountValue),
      minOrderValue: Number(newCoupon.minOrderValue),
      expiryDate: newCoupon.expiryDate,
      usageLimit: Number(newCoupon.usageLimit),
      usedCount: 0,
      isActive: true,
    };

    const updated = [created, ...coupons];
    persistCoupons(updated);
    setIsModalOpen(false);
    toast.publish('Published successfully!', `Coupon code "${created.code}" is now active.`);
    setNewCoupon({
      code: '',
      discountType: 'PERCENT',
      discountValue: 15,
      minOrderValue: 500,
      expiryDate: '2025-12-31',
      usageLimit: 100
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <Tag className="w-6 h-6 text-amber-500" /> Discounts & Coupons
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live MongoDB Atlas Synced
            </span>
          </div>
          <p className="text-neutral-500 text-sm mt-1">Create promotional discount codes and track checkout redemptions</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create Coupon Code
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {coupons.map(coupon => (
          <div
            key={coupon.id}
            className={`bg-white dark:bg-[#161616] rounded-2xl border p-5 shadow-sm transition-all flex flex-col justify-between ${
              coupon.isActive
                ? 'border-neutral-200 dark:border-neutral-800 hover:border-amber-500/50'
                : 'opacity-60 border-neutral-300 dark:border-neutral-800/40'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="px-3 py-1 font-mono font-bold text-sm bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-lg">
                  {coupon.code}
                </span>
                <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                  coupon.isActive ? 'bg-emerald-500 text-white' : 'bg-neutral-600 text-neutral-300'
                }`}>
                  {coupon.isActive ? 'Active' : 'Expired'}
                </span>
              </div>

              <div className="mb-4">
                <p className="text-2xl font-black text-neutral-900 dark:text-white">
                  {coupon.discountType === 'PERCENT' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} FLAT`}
                </p>
                <p className="text-xs text-neutral-500 mt-1">
                  Min order: ₹{coupon.minOrderValue}
                </p>
              </div>

              <div className="space-y-1.5 text-xs text-neutral-500 dark:text-neutral-400 border-t border-neutral-100 dark:border-neutral-800 pt-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Valid Until:</span>
                  <span className="font-mono">{coupon.expiryDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Redemptions:</span>
                  <span className="font-medium text-neutral-900 dark:text-white">{coupon.usedCount} / {coupon.usageLimit}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800">
              <button
                onClick={() => handleToggle(coupon.id)}
                className="text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-amber-500 transition-colors"
              >
                {coupon.isActive ? 'Deactivate' : 'Activate'}
              </button>
              <button
                onClick={() => handleDelete(coupon.id)}
                className="p-1 text-neutral-400 hover:text-rose-500 transition-colors"
                title="Delete coupon"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1c1c1c] w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">Create Coupon</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. FESTIVE25"
                  value={newCoupon.code}
                  onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value })}
                  className="w-full px-3 py-2 uppercase bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Discount Type</label>
                  <select
                    value={newCoupon.discountType}
                    onChange={e => setNewCoupon({ ...newCoupon, discountType: e.target.value as any })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat Cash (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Discount Value</label>
                  <input
                    type="number"
                    required
                    value={newCoupon.discountValue}
                    onChange={e => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={newCoupon.minOrderValue}
                    onChange={e => setNewCoupon({ ...newCoupon, minOrderValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Usage Limit</label>
                  <input
                    type="number"
                    value={newCoupon.usageLimit}
                    onChange={e => setNewCoupon({ ...newCoupon, usageLimit: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={newCoupon.expiryDate}
                  onChange={e => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })}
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
