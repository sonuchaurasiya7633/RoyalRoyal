'use client';
import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { CMSSite } from '@/types/cms';
import { Save, Globe, Phone, Mail, MapPin, Instagram, Youtube, Clock, Megaphone } from 'lucide-react';

export default function CMSSettingsPage() {
  const { site, updateSite } = useCMS();
  const [form, setForm] = useState<CMSSite>(site);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateSite(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const field = (label: string, key: keyof CMSSite, type = 'text', placeholder = '') => (
    <div>
      <label className="block text-xs font-semibold text-gray-400 light:text-slate-600 mb-1.5">{label}</label>
      <input
        type={type}
        value={(form as any)[key] as string || ''}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-200 rounded-xl text-sm text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF] placeholder:text-gray-600"
      />
    </div>
  );

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Site Settings</h2>
          <p className="text-xs text-gray-400 mt-1">Configure branding, contact info, SEO and social links.</p>
        </div>
        <button onClick={handleSave} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${saved ? 'bg-emerald-500 text-white' : 'bg-[#0066FF] text-white hover:bg-[#0055DD]'}`}>
          <Save className="w-4 h-4" />
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      {/* Branding */}
      <section className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white light:text-slate-900 flex items-center gap-2"><Globe className="w-4 h-4 text-[#00D2FF]" /> Branding & Identity</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field('Site Name', 'siteName', 'text', 'RohitRoyal Saloon')}
          {field('Tagline', 'tagline', 'text', 'Your Style. Your Identity.')}
          {field('Logo URL', 'logoUrl', 'text', '/logo.png')}
          {field('Favicon URL', 'faviconUrl', 'text', '/logo.png')}
          {field('Primary Color', 'primaryColor', 'color')}
          {field('Accent Color', 'accentColor', 'color')}
        </div>
      </section>

      {/* Contact */}
      <section className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white light:text-slate-900 flex items-center gap-2"><Phone className="w-4 h-4 text-emerald-400" /> Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field('Phone', 'phone', 'tel', '+91 98765 43210')}
          {field('Email', 'email', 'email', 'hello@rohitroyal.com')}
          {field('WhatsApp Number', 'whatsappNumber', 'text', '919876543210')}
          {field('Working Hours', 'workingHours', 'text', 'Mon–Sun: 09:00 AM – 09:30 PM')}
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-400 light:text-slate-600 mb-1.5">Address</label>
          <textarea value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} rows={2}
            className="w-full px-3 py-2.5 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-200 rounded-xl text-sm text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF] resize-none" />
        </div>
      </section>

      {/* Social */}
      <section className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white light:text-slate-900 flex items-center gap-2"><Instagram className="w-4 h-4 text-pink-400" /> Social Media Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field('Instagram URL', 'instagramUrl', 'url')}
          {field('Facebook URL', 'facebookUrl', 'url')}
          {field('YouTube URL', 'youtubeUrl', 'url')}
          {field('Twitter/X URL', 'twitterUrl', 'url')}
        </div>
      </section>

      {/* SEO */}
      <section className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white light:text-slate-900 flex items-center gap-2"><Globe className="w-4 h-4 text-blue-400" /> SEO Settings</h3>
        <div className="space-y-4">
          {field('Meta Title', 'metaTitle', 'text', 'RohitRoyal Saloon | Your Style. Your Identity.')}
          <div>
            <label className="block text-xs font-semibold text-gray-400 light:text-slate-600 mb-1.5">Meta Description</label>
            <textarea value={form.metaDescription} onChange={e => setForm(f => ({ ...f, metaDescription: e.target.value }))} rows={3}
              className="w-full px-3 py-2.5 bg-[#12181A] light:bg-white border border-[#202E33] light:border-slate-200 rounded-xl text-sm text-white light:text-slate-900 focus:outline-none focus:border-[#0066FF] resize-none" />
            <p className="text-[10px] text-gray-500 mt-1">{form.metaDescription.length}/160 chars recommended</p>
          </div>
        </div>
      </section>

      {/* Announcement Bar */}
      <section className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white light:text-slate-900 flex items-center gap-2"><Megaphone className="w-4 h-4 text-amber-400" /> Announcement Bar</h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-xs text-gray-400">{form.announcementBarEnabled ? 'Enabled' : 'Disabled'}</span>
            <div onClick={() => setForm(f => ({ ...f, announcementBarEnabled: !f.announcementBarEnabled }))}
              className={`w-10 h-5 rounded-full transition-colors ${form.announcementBarEnabled ? 'bg-[#0066FF]' : 'bg-gray-700'} relative cursor-pointer`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.announcementBarEnabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
          </label>
        </div>
        {field('Announcement Text', 'announcementBarText', 'text', '✨ Book Online & Get 10% Off Your First Visit!')}
      </section>
    </div>
  );
}
