'use client';

import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { useToast } from '@/context/ToastContext';
import { 
  Scissors, Plus, Edit2, Trash2, Search, CheckCircle, 
  Sparkles, DollarSign, Clock, Layers, Filter
} from 'lucide-react';
import { CMSService, CMSStatus } from '@/types/cms';

export default function CMSServicesPage() {
  const { cmsServices, addCMSService, updateCMSService, deleteCMSService } = useCMS();
  const toast = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Edit / New Service state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    categoryId: 'hair',
    categoryName: 'Hair Styling',
    price: 499,
    durationMinutes: 30,
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=800',
    status: 'published' as CMSStatus,
    tags: ['haircut', 'styling']
  });

  const categories = [
    { id: 'hair', name: 'Haircut & Styling' },
    { id: 'beard', name: 'Beard & Shave' },
    { id: 'facial', name: 'Facial & Skincare' },
    { id: 'color', name: 'Hair Colouring' },
    { id: 'packages', name: 'Royal Grooming Packages' },
  ];

  const filteredServices = cmsServices.filter((service: CMSService) => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          service.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || service.categoryId === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      categoryId: 'hair',
      categoryName: 'Hair Styling',
      price: 499,
      durationMinutes: 30,
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=800',
      status: 'published',
      tags: ['haircut']
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (svc: CMSService) => {
    setEditingId(svc.id);
    setFormData({
      name: svc.name,
      categoryId: svc.categoryId,
      categoryName: categories.find(c => c.id === svc.categoryId)?.name || 'General',
      price: svc.price,
      durationMinutes: svc.durationMinutes,
      description: svc.description,
      imageUrl: svc.imageUrl || '',
      status: svc.status || 'published',
      tags: svc.tags || []
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.validation('Please check your inputs.', 'Complete all required fields before saving.');
      return;
    }

    if (editingId) {
      updateCMSService(editingId, {
        name: formData.name,
        categoryId: formData.categoryId,
        price: Number(formData.price),
        durationMinutes: Number(formData.durationMinutes),
        description: formData.description,
        shortDescription: formData.description.slice(0, 80),
        imageUrl: formData.imageUrl,
        status: formData.status,
        tags: formData.tags
      });
      toast.success('Changes saved successfully!', `Service "${formData.name}" has been securely saved to the database.`);
    } else {
      addCMSService({
        name: formData.name,
        categoryId: formData.categoryId,
        price: Number(formData.price),
        durationMinutes: Number(formData.durationMinutes),
        description: formData.description,
        shortDescription: formData.description.slice(0, 80),
        imageUrl: formData.imageUrl,
        status: formData.status,
        tags: formData.tags,
        sortOrder: cmsServices.length + 1
      });
      toast.publish('Published successfully!', `New service "${formData.name}" is now available on the public website.`);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Scissors className="w-6 h-6 text-amber-500" /> Services & Catalog Manager
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Manage salon treatments, haircuts, pricing, durations and catalog categories</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Treatment / Service
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-[#161616] p-4 rounded-xl border border-neutral-200 dark:border-neutral-800">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search service name, treatment description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          <Filter className="w-4 h-4 text-neutral-400 hidden sm:block" />
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCategory === 'ALL'
                ? 'bg-amber-500 text-black font-semibold'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            All Categories ({cmsServices.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === c.id
                  ? 'bg-amber-500 text-black font-semibold'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service: CMSService) => (
          <div
            key={service.id}
            className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm hover:border-amber-500/50 transition-all flex flex-col justify-between group"
          >
            <div>
              {/* Image banner */}
              <div className="h-44 w-full relative overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                <img
                  src={service.imageUrl || 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=800'}
                  alt={service.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2.5 py-1 bg-black/70 backdrop-blur-md text-amber-400 font-semibold text-xs rounded-full border border-amber-500/30">
                    {categories.find(c => c.id === service.categoryId)?.name || service.categoryId}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className={`px-2 py-1 text-[11px] font-bold rounded-full ${
                    service.status === 'published'
                      ? 'bg-emerald-500/80 text-white'
                      : 'bg-neutral-700/80 text-neutral-300'
                  }`}>
                    {service.status}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-5">
                <h3 className="font-bold text-lg text-neutral-900 dark:text-white mb-1">{service.name}</h3>
                <p className="text-neutral-500 dark:text-neutral-400 text-xs line-clamp-2 mb-4 leading-relaxed">
                  {service.description || 'Premium grooming treatment customized for your styling desires.'}
                </p>

                <div className="flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400 pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>{service.durationMinutes} mins</span>
                  </div>
                  <div className="flex items-center gap-1 text-base font-bold text-amber-600 dark:text-amber-400">
                    ₹{service.price}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-neutral-50 dark:bg-neutral-900/40 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-end gap-2">
              <button
                onClick={() => handleOpenEdit(service)}
                className="px-3 py-1.5 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete "${service.name}"?`)) {
                    deleteCMSService(service.id);
                    toast.delete('Deleted successfully!', `The service "${service.name}" has been removed.`);
                  }
                }}
                className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredServices.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800">
          <Scissors className="w-12 h-12 text-neutral-400 mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-semibold text-neutral-900 dark:text-white">No services found</h3>
          <p className="text-neutral-500 text-xs mt-1">Try refining your search keyword or selected category</p>
        </div>
      )}

      {/* Service Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1c1c1c] w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-2xl p-6 overflow-hidden">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
              {editingId ? 'Edit Treatment / Service' : 'Add New Treatment'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Service Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Royal Fade Haircut & Beard Trim"
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Category</label>
                  <select
                    value={formData.categoryId}
                    onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Duration (Minutes)</label>
                  <input
                    type="number"
                    required
                    min={5}
                    step={5}
                    value={formData.durationMinutes}
                    onChange={e => setFormData({ ...formData, durationMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Image URL</label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Details of what this grooming package includes..."
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded-xl text-sm font-medium hover:bg-neutral-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-xl text-sm transition-all"
                >
                  {editingId ? 'Save Changes' : 'Create Treatment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
