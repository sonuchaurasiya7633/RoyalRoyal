'use client';

import React, { useState } from 'react';
import { 
  Star, MessageSquare, CheckCircle2, ChevronRight, 
  Send, Sparkles
} from 'lucide-react';

export default function UserReviewsPage() {
  const [reviews] = useState([
    {
      id: 'rev-01',
      serviceName: 'Royal Fade & Signature Beard Sculpting',
      date: '2024-11-20',
      stylist: 'Rohit Sharma (Master Artisan)',
      rating: 5,
      comment: 'Flawless taper fade and meticulous razor lineup. Best grooming craft in Mumbai.',
      status: 'APPROVED'
    }
  ]);

  const [newReview, setNewReview] = useState({
    rating: 5,
    service: 'Royal Fade Haircut',
    comment: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.comment) return;
    setSubmitted(true);
    setNewReview({ rating: 5, service: 'Royal Fade Haircut', comment: '' });
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
          <Star className="w-6 h-6 text-amber-500 fill-amber-500" /> My Service Reviews & Ratings
        </h1>
        <p className="text-neutral-500 text-sm mt-1">
          Share your styling feedback to help our master barbers maintain five-star excellence
        </p>
      </div>

      {/* Write a review form */}
      <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-neutral-900 dark:text-white">
          Rate Your Recent Styling Experience
        </h3>

        {submitted && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Thank you! Your testimonial review has been submitted for moderation.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setNewReview({ ...newReview, rating: star })}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`w-6 h-6 ${
                    star <= newReview.rating
                      ? 'text-amber-500 fill-amber-500'
                      : 'text-neutral-300 dark:text-neutral-700'
                  }`}
                />
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Service Delivered</label>
            <input
              type="text"
              value={newReview.service}
              onChange={e => setNewReview({ ...newReview, service: e.target.value })}
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Your Review & Notes</label>
            <textarea
              rows={3}
              required
              placeholder="How was your haircut, towel treatment and barber hospitality?"
              value={newReview.comment}
              onChange={e => setNewReview({ ...newReview, comment: e.target.value })}
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
          >
            <Send className="w-4 h-4" /> Submit Feedback
          </button>
        </form>
      </div>

      {/* Past reviews */}
      <div className="space-y-4">
        {reviews.map(r => (
          <div
            key={r.id}
            className="bg-white dark:bg-[#161616] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {[...Array(r.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-500" />
                ))}
              </div>
              <span className="text-xs text-neutral-400">{r.date}</span>
            </div>
            <h4 className="font-bold text-sm text-neutral-900 dark:text-white">{r.serviceName}</h4>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 italic">"{r.comment}"</p>
            <div className="text-[11px] text-amber-600 dark:text-amber-400">Stylist: {r.stylist}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
