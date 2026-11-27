'use client';

import React, { useState } from 'react';
import { 
  Star, Search, CheckCircle, XCircle, Trash2, 
  MessageSquare, User
} from 'lucide-react';

interface ReviewItem {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  service: string;
  date: string;
  status: 'APPROVED' | 'PENDING' | 'REJECTED';
}

export default function CMSReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([
    {
      id: 'rev_01',
      customerName: 'Kunal Singhania',
      rating: 5,
      comment: 'Best fade and beard styling experience in city. Rohit is a true master artist.',
      service: 'Royal Fade Haircut',
      date: '2024-11-20',
      status: 'APPROVED'
    },
    {
      id: 'rev_02',
      customerName: 'Devansh Roy',
      rating: 5,
      comment: 'Top notch hygiene, champagne hospitality and perfect execution.',
      service: 'Signature Beard Sculpting',
      date: '2024-11-19',
      status: 'APPROVED'
    },
    {
      id: 'rev_03',
      customerName: 'Rohan Mehra',
      rating: 4,
      comment: 'Great haircut, had to wait 10 mins despite booking, but styling was worth it.',
      service: 'Executive Hair Wash & Cut',
      date: '2024-11-18',
      status: 'PENDING'
    }
  ]);

  // Load from MongoDB / LocalStorage
  React.useEffect(() => {
    try {
      const cached = localStorage.getItem('rr_cms_reviews');
      if (cached) setReviews(JSON.parse(cached));
    } catch (e) {}

    fetch('/api/cms/content?key=rr_cms_reviews')
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data && Array.isArray(resData.data)) {
          setReviews(resData.data);
          try {
            localStorage.setItem('rr_cms_reviews', JSON.stringify(resData.data));
          } catch (e) {}
        }
      })
      .catch(() => {});
  }, []);

  const persistReviews = (updated: ReviewItem[]) => {
    setReviews(updated);
    try {
      localStorage.setItem('rr_cms_reviews', JSON.stringify(updated));
    } catch (e) {}

    fetch('/api/cms/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: 'rr_cms_reviews',
        data: updated,
        value: updated,
        updatedBy: 'CMS_ADMIN'
      })
    }).catch(() => {});
  };

  const [filter, setFilter] = useState('ALL');

  const handleUpdateStatus = (id: string, status: ReviewItem['status']) => {
    const updated = reviews.map(r => r.id === id ? { ...r, status } : r);
    persistReviews(updated);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this review permanently?')) {
      const updated = reviews.filter(r => r.id !== id);
      persistReviews(updated);
    }
  };

  const filtered = reviews.filter(r => filter === 'ALL' || r.status === filter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Star className="w-6 h-6 text-amber-500 fill-amber-500" /> Review & Moderation Panel
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Moderate customer reviews and decide which ratings appear on the live website</p>
        </div>
        <div className="flex gap-2">
          {['ALL', 'APPROVED', 'PENDING', 'REJECTED'].map(st => (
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

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(r => (
          <div
            key={r.id}
            className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < r.rating
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-neutral-300 dark:text-neutral-700'
                      }`}
                    />
                  ))}
                </div>
                <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                  r.status === 'APPROVED'
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : r.status === 'PENDING'
                    ? 'bg-amber-500/10 text-amber-500'
                    : 'bg-rose-500/10 text-rose-500'
                }`}>
                  {r.status}
                </span>
              </div>

              <p className="text-neutral-700 dark:text-neutral-300 text-sm mb-4 italic">
                "{r.comment}"
              </p>

              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                <div className="font-semibold text-neutral-900 dark:text-white">{r.customerName}</div>
                <div className="text-amber-600 dark:text-amber-500">{r.service} • {r.date}</div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800">
              <div className="flex gap-2">
                <button
                  onClick={() => handleUpdateStatus(r.id, 'APPROVED')}
                  className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded text-xs font-medium"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleUpdateStatus(r.id, 'REJECTED')}
                  className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded text-xs font-medium"
                >
                  Reject
                </button>
              </div>
              <button
                onClick={() => handleDelete(r.id)}
                className="p-1 text-neutral-400 hover:text-rose-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
