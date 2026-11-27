'use client';

import React, { useState } from 'react';
import { 
  LifeBuoy, MessageSquare, Phone, Mail, HelpCircle, 
  Send, CheckCircle2, ChevronRight
} from 'lucide-react';

export default function UserSupportPage() {
  const [ticket, setTicket] = useState({
    subject: '',
    category: 'Booking Query',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket.subject || !ticket.message) return;
    setSubmitted(true);
    setTicket({ subject: '', category: 'Booking Query', message: '' });
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
          <LifeBuoy className="w-6 h-6 text-amber-500" /> Customer Support & Concierge
        </h1>
        <p className="text-neutral-500 text-sm mt-1">
          Have questions about your booking, refund or styling request? Reach out directly to our support team
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quick Contact Cards */}
        <div className="space-y-4 md:col-span-1">
          <div className="bg-white dark:bg-[#161616] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800">
            <Phone className="w-6 h-6 text-amber-500 mb-2" />
            <h4 className="font-bold text-neutral-900 dark:text-white text-sm">Call Concierge</h4>
            <p className="text-xs text-neutral-400 mt-1">Mon - Sun (9 AM - 9 PM)</p>
            <a href="tel:+919876543210" className="text-amber-600 dark:text-amber-400 text-xs font-semibold mt-2 block">
              +91 98765 43210
            </a>
          </div>

          <div className="bg-white dark:bg-[#161616] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800">
            <MessageSquare className="w-6 h-6 text-emerald-500 mb-2" />
            <h4 className="font-bold text-neutral-900 dark:text-white text-sm">WhatsApp Priority</h4>
            <p className="text-xs text-neutral-400 mt-1">Instant support response</p>
            <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="text-emerald-500 text-xs font-semibold mt-2 block">
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {/* Submit Ticket Form */}
        <div className="md:col-span-2 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800">
          <h3 className="font-bold text-base text-neutral-900 dark:text-white mb-4">
            Send Support Ticket
          </h3>

          {submitted && (
            <div className="mb-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Your support request has been registered. Ticket #TKT-{Date.now().toString().slice(-4)} created. Our concierge will reply within 30 minutes.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Category</label>
              <select
                value={ticket.category}
                onChange={e => setTicket({ ...ticket, category: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                <option value="Booking Query">Booking Query</option>
                <option value="Refund & Payment">Refund & Payment</option>
                <option value="Stylist Feedback">Stylist Feedback</option>
                <option value="Custom Event Package">Custom Event Package</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Subject</label>
              <input
                type="text"
                required
                placeholder="e.g. Question regarding rescheduling BK-1001"
                value={ticket.subject}
                onChange={e => setTicket({ ...ticket, subject: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Message</label>
              <textarea
                rows={4}
                required
                placeholder="Explain the issue or assistance required..."
                value={ticket.message}
                onChange={e => setTicket({ ...ticket, message: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
            >
              <Send className="w-4 h-4" /> Submit Inquiry
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
