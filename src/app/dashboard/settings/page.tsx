'use client';

import React, { useState } from 'react';
import { 
  Settings, Bell, Lock, User, Smartphone, Shield, 
  Check, Save
} from 'lucide-react';

export default function UserSettingsPage() {
  const [preferences, setPreferences] = useState({
    smsAlerts: true,
    whatsappAlerts: true,
    emailReminders: true,
    promotionalOffers: false,
    preferredStylist: 'Rohit Sharma (Master Artisan)',
    darkMode: true
  });

  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-amber-500" /> Account Preferences
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Manage notification reminders, WhatsApp alerts and appointment preferences</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Notification Settings */}
        <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
          <h3 className="font-bold text-base text-neutral-900 dark:text-white flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
            <Bell className="w-5 h-5 text-amber-500" /> Communication & Reminders
          </h3>

          <div className="space-y-3">
            <label className="flex items-center justify-between cursor-pointer p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-900/60">
              <div>
                <div className="text-sm font-semibold text-neutral-900 dark:text-white">WhatsApp Appointment Alerts</div>
                <div className="text-xs text-neutral-400">Receive instant slot confirmation and live ETA on WhatsApp</div>
              </div>
              <input
                type="checkbox"
                checked={preferences.whatsappAlerts}
                onChange={e => setPreferences({ ...preferences, whatsappAlerts: e.target.checked })}
                className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-900/60">
              <div>
                <div className="text-sm font-semibold text-neutral-900 dark:text-white">SMS Reminder (2 Hours Prior)</div>
                <div className="text-xs text-neutral-400">Get an automated text reminder before your grooming chair is prepped</div>
              </div>
              <input
                type="checkbox"
                checked={preferences.smsAlerts}
                onChange={e => setPreferences({ ...preferences, smsAlerts: e.target.checked })}
                className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-900/60">
              <div>
                <div className="text-sm font-semibold text-neutral-900 dark:text-white">Email Tax Invoices</div>
                <div className="text-xs text-neutral-400">Automatically receive PDF receipts for every confirmed payment</div>
              </div>
              <input
                type="checkbox"
                checked={preferences.emailReminders}
                onChange={e => setPreferences({ ...preferences, emailReminders: e.target.checked })}
                className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500"
              />
            </label>
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'Preferences Saved!' : 'Save Preferences'}
        </button>
      </form>
    </div>
  );
}
