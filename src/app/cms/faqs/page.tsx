'use client';

import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { useToast } from '@/context/ToastContext';
import { 
  HelpCircle, Plus, Trash2, Edit2, Search, CheckCircle, 
  ChevronDown, ChevronUp, Sparkles
} from 'lucide-react';
import { CMSFAQ } from '@/types/cms';

export default function CMSFAQsPage() {
  const { faqs, addFAQ, updateFAQ, deleteFAQ } = useCMS();
  const toast = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFaq, setNewFaq] = useState({
    question: '',
    answer: '',
    category: 'General'
  });

  const handleDelete = (id: string) => {
    if (confirm('Delete FAQ permanently from MongoDB?')) {
      deleteFAQ(id);
      toast.delete('Deleted successfully!', 'The selected FAQ has been removed.');
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaq.question.trim() || !newFaq.answer.trim()) {
      toast.validation('Please check your inputs.', 'Please complete both the question and answer fields.');
      return;
    }

    addFAQ({
      question: newFaq.question,
      answer: newFaq.answer,
      category: newFaq.category,
      status: 'published',
      sortOrder: faqs.length + 1
    });

    setIsModalOpen(false);
    setNewFaq({ question: '', answer: '', category: 'General' });
    toast.publish('Published successfully!', 'New FAQ is now available on the public website.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-amber-500" /> Frequently Asked Questions (FAQ)
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Database Connected
            </span>
          </div>
          <p className="text-neutral-500 text-sm mt-1">Manage public help questions, booking guides and salon policies</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      {/* FAQs List */}
      <div className="space-y-4">
        {faqs.map(faq => (
          <div
            key={faq.id}
            className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-sm hover:border-amber-500/40 transition-colors"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-2 inline-block">
                  {faq.category}
                </span>
                <h3 className="font-bold text-neutral-900 dark:text-white text-base mb-1">
                  {faq.question}
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm leading-relaxed">
                  {faq.answer}
                </p>
              </div>
              <button
                onClick={() => handleDelete(faq.id)}
                className="p-1.5 text-neutral-400 hover:text-rose-500 transition-colors"
                title="Delete FAQ"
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
          <div className="bg-white dark:bg-[#1c1c1c] w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">Add New FAQ</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Category</label>
                <select
                  value={newFaq.category}
                  onChange={e => setNewFaq({ ...newFaq, category: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="General">General</option>
                  <option value="Booking & Payments">Booking & Payments</option>
                  <option value="Stylists & Freelancers">Stylists & Freelancers</option>
                  <option value="Hygiene & Sanitation">Hygiene & Sanitation</option>
                  <option value="VIP Lounge">VIP Lounge</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Question</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Do I need to book in advance?"
                  value={newFaq.question}
                  onChange={e => setNewFaq({ ...newFaq, question: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Answer</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide helpful detailed answer..."
                  value={newFaq.answer}
                  onChange={e => setNewFaq({ ...newFaq, answer: e.target.value })}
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
