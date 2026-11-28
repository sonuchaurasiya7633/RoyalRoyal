'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import { 
  Inbox, Search, Mail, Phone, Calendar, CheckCircle2, 
  Trash2, MessageSquare, RefreshCw, Archive
} from 'lucide-react';

interface EnquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'UNREAD' | 'REPLIED' | 'ARCHIVED';
  createdAt: string;
}

export default function CMSEnquiriesPage() {
  const toast = useToast();
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const fetchEnquiries = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/enquiries');
      const data = await res.json();
      if (data.success && Array.isArray(data.enquiries)) {
        setEnquiries(data.enquiries);
      }
    } catch {
      toast.error('Network Error', 'Failed to retrieve enquiries.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const handleToggleStatus = async (id: string, status: EnquiryItem['status']) => {
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update status');
      }

      setEnquiries(prev => prev.map(e => e.id === id ? { ...e, status } : e));
      toast.success('Status Updated', `Enquiry marked ${status}`);
    } catch (err: any) {
      toast.error('Update Failed', err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/enquiries/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');

      setEnquiries(prev => prev.filter(e => e.id !== id));
      toast.success('Deleted', 'Enquiry submission removed.');
    } catch (err: any) {
      toast.error('Delete Failed', err.message);
    }
  };

  const filtered = enquiries.filter(e => {
    const matchFilter = filter === 'ALL' || e.status === filter;
    const matchSearch =
      (e.name && e.name.toLowerCase().includes(search.toLowerCase())) ||
      (e.email && e.email.toLowerCase().includes(search.toLowerCase())) ||
      (e.subject && e.subject.toLowerCase().includes(search.toLowerCase())) ||
      (e.message && e.message.toLowerCase().includes(search.toLowerCase()));
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Inbox className="w-6 h-6 text-amber-500" /> Customer Inquiries & Contact Submissions
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Review contact form inquiries, corporate packages and custom styling requests</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchEnquiries}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-white transition-colors"
            title="Refresh Enquiries"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <div className="flex gap-1.5">
            {['ALL', 'UNREAD', 'REPLIED', 'ARCHIVED'].map(st => (
              <button
                key={st}
                onClick={() => setFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filter === st
                    ? 'bg-amber-500 text-black font-semibold'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by client name, email, subject or message text..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#0D1214] border border-[#1A2426] rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Enquiries Cards */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="p-12 text-center text-neutral-400 bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-amber-500" />
            <span>Loading inquiries from database...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-neutral-400 bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800">
            No customer inquiries found.
          </div>
        ) : (
          filtered.map(e => (
            <div
              key={e.id}
              className={`p-6 rounded-2xl border transition-all ${
                e.status === 'UNREAD'
                  ? 'bg-amber-500/[0.03] border-amber-500/30 dark:bg-amber-500/[0.02]'
                  : 'bg-white dark:bg-[#161616] border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    e.status === 'UNREAD'
                      ? 'bg-amber-500/15 text-amber-500'
                      : e.status === 'REPLIED'
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-neutral-500/15 text-neutral-400'
                  }`}>
                    {e.status}
                  </span>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white">{e.subject}</h3>
                </div>

                <div className="flex items-center gap-2">
                  {e.status !== 'REPLIED' && (
                    <button
                      onClick={() => handleToggleStatus(e.id, 'REPLIED')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark Replied
                    </button>
                  )}
                  {e.status !== 'ARCHIVED' && (
                    <button
                      onClick={() => handleToggleStatus(e.id, 'ARCHIVED')}
                      className="px-3 py-1.5 rounded-lg bg-neutral-500/15 text-neutral-400 hover:bg-neutral-500/25 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Archive className="w-3.5 h-3.5" /> Archive
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(e.id)}
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 transition-colors"
                    title="Delete inquiry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed mb-4 bg-neutral-50 dark:bg-neutral-900/50 p-3.5 rounded-xl border border-neutral-100 dark:border-neutral-800">
                {e.message}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <span className="font-semibold text-neutral-800 dark:text-neutral-200">{e.name}</span>
                <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {e.email}</span>
                {e.phone && <span className="flex items-center gap-1 font-mono"><Phone className="w-3.5 h-3.5" /> {e.phone}</span>}
                <span className="flex items-center gap-1 font-mono ml-auto"><Calendar className="w-3.5 h-3.5" /> {e.createdAt}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
