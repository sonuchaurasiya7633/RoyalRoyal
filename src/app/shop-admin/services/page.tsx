'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { formatCurrencyINR } from '@/lib/utils';
import { SalonService } from '@/types';
import {
  Scissors, Plus, Edit, Trash2, Clock, Search, Sparkles, Check, Image as ImageIcon
} from 'lucide-react';

export default function ShopAdminServicesPage() {
  const { salons, services, addService, updateService, deleteService } = useApp();
  const mySalon = salons[0];
  const salonServices = services.filter(s => s.salonId === mySalon?.id);

  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<SalonService | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [price, setPrice] = useState(500);
  const [duration, setDuration] = useState(30);
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');

  const filtered = salonServices.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddModal = () => {
    setEditingService(null);
    setName('');
    setPrice(650);
    setDuration(35);
    setDescription('');
    setImage('https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80');
    setShowModal(true);
  };

  const openEditModal = (srv: SalonService) => {
    setEditingService(srv);
    setName(srv.name);
    setPrice(srv.price);
    setDuration(srv.durationMinutes);
    setDescription(srv.description);
    setImage(srv.image);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingService) {
      updateService({
        ...editingService,
        name,
        price: Number(price),
        durationMinutes: Number(duration),
        description,
        image: image || editingService.image
      });
    } else {
      addService({
        salonId: mySalon.id,
        categoryId: 'cat-1',
        name,
        price: Number(price),
        durationMinutes: Number(duration),
        description,
        image: image || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80',
        isActive: true
      });
    }

    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">Service Catalog & Menu</span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Services & Pricing Configuration</h1>
          <p className="text-xs text-gray-400 mt-1">Configure pricing, estimated treatment durations, descriptions, and availability rendered on the public website.</p>
        </div>

        <button
          onClick={openAddModal}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-950/40 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-[#12181A] border border-[#202E33] p-4 rounded-2xl flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search service name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>
        <span className="text-xs text-gray-400 hidden sm:inline">
          Active Menu: <strong className="text-emerald-400">{salonServices.length} Treatments</strong>
        </span>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(srv => (
          <div
            key={srv.id}
            className="bg-[#12181A] border border-[#202E33] hover:border-emerald-500/40 rounded-2xl overflow-hidden p-5 flex flex-col justify-between shadow-lg space-y-4 group transition-all"
          >
            <div className="space-y-3">
              <div className="h-40 rounded-xl overflow-hidden relative">
                <img src={srv.image} alt={srv.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-md text-xs font-semibold text-gray-200 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  {srv.durationMinutes} mins
                </span>
              </div>

              <div>
                <h3 className="font-serif font-bold text-white text-base group-hover:text-emerald-400 transition-colors">
                  {srv.name}
                </h3>
                <p className="text-xs text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                  {srv.description}
                </p>
                <div className="text-lg font-bold text-[#D4AF37] mt-3">
                  {formatCurrencyINR(srv.price)}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1C262A] flex items-center justify-between">
              <span className="text-[11px] text-emerald-400 font-medium">● Visible on Customer App</span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditModal(srv)}
                  className="p-2 bg-[#0B0F10] border border-[#202E33] hover:border-emerald-500 rounded-lg text-gray-300 hover:text-white transition-colors"
                  title="Edit Service"
                >
                  <Edit className="w-4 h-4 text-emerald-400" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Remove "${srv.name}" from the active menu?`)) {
                      deleteService(srv.id);
                    }
                  }}
                  className="p-2 bg-[#0B0F10] border border-[#202E33] hover:border-rose-600 rounded-lg text-gray-300 hover:text-rose-400 transition-colors"
                  title="Delete Service"
                >
                  <Trash2 className="w-4 h-4 text-rose-400" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Service Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#12181A] border border-emerald-500/70 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl">
            <h3 className="text-xl font-serif font-bold text-white">
              {editingService ? 'Edit Treatment Details' : 'Create New Salon Treatment'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 mb-1 font-medium">Service / Treatment Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Royal Keratin Spa Therapy"
                  required
                  className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 mb-1 font-medium">Price (₹ INR)</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    min={50}
                    required
                    className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 mb-1 font-medium">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    min={10}
                    required
                    className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 mb-1 font-medium">Image URL</label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1 font-medium">Detailed Procedure Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail treatment procedure, specialized products, and expected client outcome..."
                  className="w-full px-3 py-2 bg-[#0B0F10] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  Save to Menu
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-[#202E33] text-gray-300 text-xs rounded-xl hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
