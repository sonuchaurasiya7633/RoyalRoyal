'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useCMS } from '@/context/CMSContext';
import { useRitualCart } from '@/context/RitualCartContext';
import { useToast } from '@/context/ToastContext';
import { SalonService } from '@/types';
import { formatCurrencyINR } from '@/lib/utils';
import { Clock, Search, Filter, Sparkles, ChevronRight, Check, Plus, ShoppingBag } from 'lucide-react';

export default function ServicesPage() {
  const { services, categories, salons } = useApp();
  const { cmsServices } = useCMS();
  const ritualCart = useRitualCart();
  const toast = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Dynamic published services from MongoDB Atlas
  const publishedCmsServices = cmsServices.filter(s => s.status === 'published');
  const baseServices: (SalonService & { categoryName?: string; isPopular?: boolean; imageUrl?: string })[] = publishedCmsServices.length > 0
    ? publishedCmsServices.map(s => ({
        id: s.id,
        name: s.name,
        description: s.description,
        price: s.price,
        durationMinutes: s.durationMinutes,
        categoryId: s.categoryId,
        categoryName: s.categoryName,
        isActive: true,
        salonId: 'salon-1',
        isPopular: s.isPopular,
        image: s.imageUrl || 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80',
        imageUrl: s.imageUrl || 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80',
      }))
    : services.filter(s => s.isActive);

  let filtered = baseServices;

  if (selectedCategory !== 'all') {
    filtered = filtered.filter(s => s.categoryId === selectedCategory);
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q)
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-[#E0F2FE] light:text-[#C2185B] text-xs font-bold uppercase tracking-widest">
          Haute Grooming Menu
        </span>
        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white light:text-slate-900">
          Services, Pricing & Durations
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 light:text-slate-600">
          Explore treatments rendered by master barbers and skin aesthetic specialists. Select any service to book your private suite.
        </p>
      </div>

      {/* Filter and Search */}
      <div className="biz-glass-panel border border-[#2C0F27] light:border-pink-200 p-5 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search service by name or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#180B1B] light:bg-slate-50 border border-[#2C0F27] light:border-pink-200 rounded-xl text-xs text-white light:text-slate-900 placeholder-gray-500 focus:outline-none focus:border-[#C2185B] transition-all"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white shadow-md border border-[#E0F2FE]/30'
                : 'bg-[#180B1B] light:bg-slate-100 border border-[#2C0F27] light:border-slate-300 text-gray-400 light:text-slate-700 hover:text-[#E0F2FE] light:hover:text-[#C2185B]'
            }`}
          >
            All Categories
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white font-bold shadow-md border border-[#E0F2FE]/30'
                  : 'bg-[#180B1B] light:bg-slate-100 border border-[#2C0F27] light:border-slate-300 text-gray-400 light:text-slate-700 hover:text-[#E0F2FE] light:hover:text-[#C2185B]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(srv => {
          const salon = salons.find(s => s.id === srv.salonId);
          return (
            <div
              key={srv.id}
              className="biz-card-interactive border border-[#2C0F27] light:border-pink-200 rounded-3xl overflow-hidden hover:border-[#E0F2FE]/50 transition-all flex flex-col justify-between group shadow-lg"
            >
              <div className="h-48 overflow-hidden relative">
                <img
                  src={srv.image}
                  alt={srv.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-md text-xs text-gray-200 font-semibold flex items-center gap-1 border border-[#E0F2FE]/20 keep-white">
                  <Clock className="w-3.5 h-3.5 text-[#E0F2FE]" />
                  {srv.durationMinutes} mins
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] text-[#E0F2FE] light:text-[#C2185B] font-bold uppercase tracking-wider block mb-1">
                    {salon?.name || 'RohitRoyal Salon'}
                  </span>
                  <h3 className="font-serif font-bold text-white light:text-slate-900 text-lg group-hover:text-[#E0F2FE] light:group-hover:text-[#C2185B] transition-colors">
                    {srv.name}
                  </h3>
                  <p className="text-xs text-gray-400 light:text-slate-600 line-clamp-3 mt-2 leading-relaxed">
                    {srv.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#2C0F27] light:border-pink-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-bold text-[#C2185B]">
                      {formatCurrencyINR(srv.price)}
                    </div>
                    <span className="text-[10px] text-gray-400 block">{srv.durationMinutes} mins</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const inCart = ritualCart.isInCart(srv.id);
                        ritualCart.toggleItem({
                          id: srv.id,
                          title: srv.name,
                          price: srv.price,
                          durationMinutes: srv.durationMinutes,
                          category: srv.categoryName || 'Service',
                          imageUrl: srv.image || srv.imageUrl,
                        });
                        if (inCart) {
                          toast.delete(
                            'Removed from Ritual',
                            `${srv.name} removed from your session bundle.`
                          );
                        } else {
                          toast.success(
                            'Added to Ritual Cart!',
                            `${srv.name} added. Click Cart or Book Chair to finalize.`
                          );
                        }
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        ritualCart.isInCart(srv.id)
                          ? 'bg-[#C2185B] text-white shadow-[0_0_15px_rgba(194,24,91,0.5)] border border-pink-400'
                          : 'bg-white/5 hover:bg-white/10 text-white light:text-slate-800 border border-white/10 light:border-slate-300'
                      }`}
                    >
                      {ritualCart.isInCart(srv.id) ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#E0F2FE]" />
                          <span>In Ritual</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 text-[#E0F2FE]" />
                          <span>Add to Ritual</span>
                        </>
                      )}
                    </button>
                    <Link
                      href={`/#booking?service=${encodeURIComponent(srv.name)}`}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#E91E63] to-[#C2185B] hover:from-[#C2185B] hover:to-[#880E4F] border border-[#E0F2FE]/30 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1 shadow-md shadow-[#C2185B]/30"
                    >
                      <span>Book</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
