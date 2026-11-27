'use client';

import React, { useState } from 'react';
import { 
  Inbox, Search, Mail, Phone, Calendar, CheckCircle2, 
  Trash2, MessageSquare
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
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([
    {
      id: 'enq_01',
      name: 'Aditya Oberoi',
      email: 'aditya@example.com',
      phone: '+91 98200 11223',
      subject: 'Wedding Groom Package Booking Enquiry',
      message: 'Looking for a complete groom + 5 groomsmen package for December 14th morning. Do you provide dedicated on-location bridal/groom suites?',
      status: 'UNREAD',
      createdAt: '2024-11-20 15:40'
    },
    {
      id: 'enq_02',
      name: 'Manish Chawla',
      email: 'manish.c@example.com',
      phone: '+91 97111 88990',
      subject: 'Corporate Membership Question',
      message: 'Can our company purchase monthly executive grooming passes for 20 team members?',
      status: 'REPLIED',
      createdAt: '2024-11-19 12:10'
    }
  ]);

  const [filter, setFilter] = useState('ALL');

  const handleToggleStatus = (id: string, status: EnquiryItem['status']) => {
    setEnquiries(prev => prev.map(e => e.id === id ? { ...e, status } : e));
  };

  const handleDelete = (id: string) => {
    setEnquiries(prev => prev.filter(e => e.id !== id));
  };

  const filtered = enquiries.filter(e => filter === 'ALL' || e.status === filter);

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
        <div className="flex gap-2">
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

      {/* List */}
      <div className="space-y-4">
        {filtered.map(item => (
          <div
            key={item.id}
            className={`bg-white dark:bg-[#161616] rounded-2xl border p-5 shadow-sm transition-all ${
              item.status === 'UNREAD'
                ? 'border-amber-500/50 bg-amber-500/5 dark:bg-amber-500/[0.02]'
                : 'border-neutral-200 dark:border-neutral-800'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                  item.status === 'UNREAD'
                    ? 'bg-amber-500 text-black'
                    : item.status === 'REPLIED'
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : 'bg-neutral-500/10 text-neutral-400'
                }`}>
                  {item.status}
                </span>
                <h3 className="font-bold text-neutral-900 dark:text-white text-base">
                  {item.subject}
                </h3>
              </div>
              <div className="text-xs text-neutral-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {item.createdAt}
              </div>
            </div>

            <p className="text-sm text-neutral-700 dark:text-neutral-300 mb-4 bg-neutral-50 dark:bg-neutral-900/60 p-4 rounded-xl border border-neutral-100 dark:border-neutral-800">
              {item.message}
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-neutral-500 pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-4">
                <span className="font-semibold text-neutral-900 dark:text-white">{item.name}</span>
                <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-amber-500" /> {item.email}</span>
                <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-amber-500" /> {item.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                {item.status === 'UNREAD' && (
                  <button
                    onClick={() => handleToggleStatus(item.id, 'REPLIED')}
                    className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-medium"
                  >
                    Mark as Replied
                  </button>
                )}
                {item.status !== 'ARCHIVED' && (
                  <button
                    onClick={() => handleToggleStatus(item.id, 'ARCHIVED')}
                    className="px-3 py-1 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 rounded-lg text-xs font-medium"
                  >
                    Archive
                  </button>
                )}
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1 text-neutral-400 hover:text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
