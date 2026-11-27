'use client';

import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { useToast } from '@/context/ToastContext';
import { 
  Quote, Plus, Trash2, Edit2, Star, CheckCircle, 
  Eye, EyeOff
} from 'lucide-react';
import { CMSTestimonial, CMSStatus } from '@/types/cms';

export default function CMSTestimonialsPage() {
  const { testimonials, addTestimonial, updateTestimonial, deleteTestimonial } = useCMS();
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    customerName: '',
    serviceReceived: 'Royal Fade Haircut',
    review: '',
    rating: 5,
    customerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    status: 'published' as CMSStatus,
    sortOrder: 1
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      customerName: '',
      serviceReceived: 'Royal Fade Haircut',
      review: '',
      rating: 5,
      customerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      status: 'published',
      sortOrder: testimonials.length + 1
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (t: CMSTestimonial) => {
    setEditingId(t.id);
    setFormData({
      customerName: t.customerName,
      serviceReceived: t.serviceReceived || 'Royal Fade Haircut',
      review: t.review,
      rating: t.rating || 5,
      customerAvatar: t.customerAvatar || '',
      status: t.status || 'published',
      sortOrder: t.sortOrder || 1
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName.trim() || !formData.review.trim()) {
      toast.validation('Please check your inputs.', 'Please provide customer name and review text.');
      return;
    }

    if (editingId) {
      updateTestimonial(editingId, {
        customerName: formData.customerName,
        serviceReceived: formData.serviceReceived,
        review: formData.review,
        rating: Number(formData.rating),
        customerAvatar: formData.customerAvatar,
        status: formData.status,
        sortOrder: Number(formData.sortOrder)
      });
      toast.success('Changes saved successfully!', 'Testimonial has been securely saved to the database.');
    } else {
      addTestimonial({
        customerName: formData.customerName,
        serviceReceived: formData.serviceReceived,
        review: formData.review,
        rating: Number(formData.rating),
        customerAvatar: formData.customerAvatar,
        status: formData.status,
        sortOrder: Number(formData.sortOrder)
      });
      toast.publish('Published successfully!', 'New testimonial is now available on the public website.');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Quote className="w-6 h-6 text-amber-500" /> Testimonial Showcase Manager
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Manage verified customer endorsements displayed on the public landing page</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map((t: CMSTestimonial) => (
          <div
            key={t.id}
            className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={t.customerAvatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'}
                    alt={t.customerName}
                    className="w-10 h-10 rounded-full object-cover border border-amber-500/30"
                  />
                  <div>
                    <h4 className="font-bold text-neutral-900 dark:text-white text-sm">{t.customerName}</h4>
                    <p className="text-xs text-neutral-400">{t.serviceReceived}</p>
                  </div>
                </div>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < (t.rating || 5)
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-neutral-300 dark:text-neutral-700'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs text-neutral-600 dark:text-neutral-300 italic mb-4 leading-relaxed">
                "{t.review}"
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-neutral-100 dark:border-neutral-800">
              <span className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                t.status === 'published' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-neutral-500/10 text-neutral-400'
              }`}>
                {t.status}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenEdit(t)}
                  className="px-2.5 py-1 text-xs text-neutral-700 dark:text-neutral-300 hover:text-amber-500 font-medium"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm('Delete this testimonial from MongoDB?')) {
                      deleteTestimonial(t.id);
                      toast.delete('Deleted successfully!', 'The selected testimonial has been removed.');
                    }
                  }}
                  className="p-1 text-neutral-400 hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1c1c1c] w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">
              {editingId ? 'Edit Testimonial' : 'New Testimonial'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Customer Name</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Service Received</label>
                  <input
                    type="text"
                    value={formData.serviceReceived}
                    onChange={e => setFormData({ ...formData, serviceReceived: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Rating (1-5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={formData.rating}
                    onChange={e => setFormData({ ...formData, rating: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Avatar Image URL</label>
                <input
                  type="url"
                  value={formData.customerAvatar}
                  onChange={e => setFormData({ ...formData, customerAvatar: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Review</label>
                <textarea
                  rows={3}
                  required
                  value={formData.review}
                  onChange={e => setFormData({ ...formData, review: e.target.value })}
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
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
