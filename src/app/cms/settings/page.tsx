'use client';

import React, { useState, useEffect } from 'react';
import { useCMS } from '@/context/CMSContext';
import { useToast } from '@/context/ToastContext';
import CMSSaveButton, { SaveButtonState } from '@/components/ui/CMSSaveButton';
import { 
  Settings, Globe, Shield, Phone, Mail, 
  MapPin, Clock, Sparkles, Check, RefreshCw, AlertCircle
} from 'lucide-react';

export default function CMSSettingsPage() {
  const { site, updateSite, saveToDB } = useCMS();
  const toast = useToast();

  const [salonSettings, setSalonSettings] = useState({
    salonName: 'RRB RohitRoyal Saloon',
    tagline: 'Your Style. Your Identity.',
    phone: '+91 98765 43210',
    email: 'contact@rohitroyalsaloon.com',
    address: 'Shop 104, Royal Crest Galleria, Link Road, Mumbai, Maharashtra 400053',
    openingHours: 'Mon - Sun: 09:00 AM - 09:30 PM',
    taxRate: 18,
    bookingDepositPercent: 50,
    enableOnlinePayments: true,
    metaTitle: 'RRB RohitRoyal Saloon — High-End Luxury Men Grooming & Barbering',
    metaDescription: 'Experience bespoke haircutting, beard sculpting, and luxury grooming at RohitRoyal Saloon. Book your seat online today.',
  });

  const [saveButtonState, setSaveButtonState] = useState<SaveButtonState>('idle');
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Hydrate from localStorage or MongoDB / CMSContext on load
  useEffect(() => {
    // 1. First check localStorage
    try {
      const cached = localStorage.getItem('rr_cms_settings');
      if (cached) {
        setSalonSettings(JSON.parse(cached));
      }
    } catch (e) {}

    // 2. Fetch directly from MongoDB Atlas
    fetch('/api/cms/content?key=rr_cms_settings')
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data) {
          setSalonSettings(resData.data);
          try {
            localStorage.setItem('rr_cms_settings', JSON.stringify(resData.data));
          } catch (e) {}
          if (resData.updatedAt) {
            setLastSavedTime(new Date(resData.updatedAt).toLocaleTimeString());
          }
        } else if (site) {
          // Fall back to CMSContext site data
          setSalonSettings(prev => ({
            ...prev,
            salonName: site.salonName || site.siteName || prev.salonName,
            tagline: site.tagline || prev.tagline,
            phone: site.phone || prev.phone,
            email: site.email || prev.email,
            address: site.address || prev.address,
            openingHours: site.openingHours || site.workingHours || prev.openingHours,
            taxRate: site.taxRate ?? prev.taxRate,
            bookingDepositPercent: site.bookingDepositPercent ?? prev.bookingDepositPercent,
            enableOnlinePayments: site.enableOnlinePayments ?? prev.enableOnlinePayments,
            metaTitle: site.metaTitle || prev.metaTitle,
            metaDescription: site.metaDescription || prev.metaDescription,
          }));
        }
      })
      .catch(() => {});
  }, [site]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaveButtonState('saving');
    const toastId = toast.loading('Saving changes...', 'Your changes are being processed.');

    try {
      // 1. Update CMSContext (syncs site, announces to frontend navbar/footer)
      updateSite({
        salonName: salonSettings.salonName,
        siteName: salonSettings.salonName,
        tagline: salonSettings.tagline,
        phone: salonSettings.phone,
        email: salonSettings.email,
        address: salonSettings.address,
        workingHours: salonSettings.openingHours,
        openingHours: salonSettings.openingHours,
        taxRate: salonSettings.taxRate,
        bookingDepositPercent: salonSettings.bookingDepositPercent,
        enableOnlinePayments: salonSettings.enableOnlinePayments,
        metaTitle: salonSettings.metaTitle,
        metaDescription: salonSettings.metaDescription,
      });

      // 2. Cache in localStorage
      localStorage.setItem('rr_cms_settings', JSON.stringify(salonSettings));

      // 3. Persist explicitly to MongoDB Atlas cmscontents collection with acknowledgement
      const success = await saveToDB('rr_cms_settings', salonSettings);

      if (success) {
        setSaveButtonState('saved');
        const now = new Date().toLocaleTimeString();
        setLastSavedTime(now);
        toast.success(
          'Changes saved successfully!',
          'Your changes have been securely saved to the database.',
          toastId
        );
        setTimeout(() => setSaveButtonState('idle'), 3000);
      } else {
        setSaveButtonState('error');
        toast.error('Unable to save changes.', 'Something went wrong. Please try again.', toastId);
      }
    } catch (err: any) {
      console.error('Failed to save settings to MongoDB:', err);
      setSaveButtonState('error');
      if (!navigator.onLine) {
        toast.network('Connection interrupted.', 'Please check your internet connection and try again.', toastId);
      } else {
        toast.error('Unable to save changes.', 'Something went wrong. Please try again.', toastId);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-amber-500" /> Salon & CMS Settings
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live MongoDB Atlas Sync
            </span>
          </div>
          <p className="text-neutral-500 text-sm mt-1">
            Configure salon business information, SEO metadata, contact details and financial rates
            {lastSavedTime && <span className="ml-2 text-xs text-amber-500">• Last synced at {lastSavedTime}</span>}
          </p>
        </div>
        <CMSSaveButton
          state={saveButtonState}
          onClick={() => handleSave()}
          idleText="Save Configuration"
          savingText="Saving to Database..."
          savedText="Saved to MongoDB!"
        />
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Info */}
        <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
          <h3 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
            <Globe className="w-5 h-5 text-amber-500" /> Salon Brand & Contact Details
          </h3>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Salon Name</label>
            <input
              type="text"
              value={salonSettings.salonName}
              onChange={e => setSalonSettings({ ...salonSettings, salonName: e.target.value })}
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Brand Tagline</label>
            <input
              type="text"
              value={salonSettings.tagline}
              onChange={e => setSalonSettings({ ...salonSettings, tagline: e.target.value })}
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Phone</label>
              <input
                type="text"
                value={salonSettings.phone}
                onChange={e => setSalonSettings({ ...salonSettings, phone: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Email</label>
              <input
                type="email"
                value={salonSettings.email}
                onChange={e => setSalonSettings({ ...salonSettings, email: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Physical Address</label>
            <input
              type="text"
              value={salonSettings.address}
              onChange={e => setSalonSettings({ ...salonSettings, address: e.target.value })}
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Working Schedule</label>
            <input
              type="text"
              value={salonSettings.openingHours}
              onChange={e => setSalonSettings({ ...salonSettings, openingHours: e.target.value })}
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* SEO & Billing Settings */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <Sparkles className="w-5 h-5 text-amber-500" /> Search Engine Optimization (SEO)
            </h3>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Meta Title</label>
              <input
                type="text"
                value={salonSettings.metaTitle}
                onChange={e => setSalonSettings({ ...salonSettings, metaTitle: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Meta Description</label>
              <textarea
                rows={3}
                value={salonSettings.metaDescription}
                onChange={e => setSalonSettings({ ...salonSettings, metaDescription: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <Shield className="w-5 h-5 text-amber-500" /> Billing & Payment Rules
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">GST Tax Rate (%)</label>
                <input
                  type="number"
                  value={salonSettings.taxRate}
                  onChange={e => setSalonSettings({ ...salonSettings, taxRate: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Deposit Required (%)</label>
                <input
                  type="number"
                  value={salonSettings.bookingDepositPercent}
                  onChange={e => setSalonSettings({ ...salonSettings, bookingDepositPercent: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="onlinePay"
                checked={salonSettings.enableOnlinePayments}
                onChange={e => setSalonSettings({ ...salonSettings, enableOnlinePayments: e.target.checked })}
                className="rounded text-amber-500 focus:ring-amber-500"
              />
              <label htmlFor="onlinePay" className="text-xs text-neutral-700 dark:text-neutral-300">
                Enable Instant Razorpay Online Checkout (UPI / Cards)
              </label>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
