'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useCMS } from '@/context/CMSContext';
import { useToast } from '@/context/ToastContext';
import CMSSaveButton, { SaveButtonState } from '@/components/ui/CMSSaveButton';
import { 
  Globe, Layout, Sparkles, UploadCloud, Trash2, RefreshCw, 
  Save, CheckCircle2, Eye, Plus, Edit2, Image as ImageIcon,
  BookOpen, Scissors, Phone, MapPin, Star, Shield
} from 'lucide-react';

export default function CMSPagesManagement() {
  const { 
    site, updateSite, 
    heroes, updateHero, 
    gallery, addGalleryItem, updateGalleryItem, deleteGalleryItem,
    cmsServices,
    testimonials,
    saveToDB
  } = useCMS();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<'HOME' | 'SERVICES' | 'PORTFOLIO' | 'ABOUT' | 'CONTACT'>('HOME');
  const [homeSaveState, setHomeSaveState] = useState<SaveButtonState>('idle');
  const [aboutSaveState, setAboutSaveState] = useState<SaveButtonState>('idle');
  const [contactSaveState, setContactSaveState] = useState<SaveButtonState>('idle');

  // Home Page Form State
  const activeHero = heroes[0] || {
    id: 'hero-1',
    headline: 'Your Style. Your Identity.',
    subheadline: 'Delhi\'s most coveted haute grooming destination. Where artistry meets obsession.',
    ctaPrimaryText: 'Book Appointment',
    ctaPrimaryLink: '#booking',
    ctaSecondaryText: 'Explore Services',
    ctaSecondaryLink: '#services',
    backgroundUrl: '/images/hero-banner.png',
    backgroundType: 'image'
  };

  const [heroHeadline, setHeroHeadline] = useState(activeHero.headline);
  const [heroSubheadline, setHeroSubheadline] = useState(activeHero.subheadline);
  const [heroImage, setHeroImage] = useState(activeHero.backgroundUrl || '');
  const [announcementText, setAnnouncementText] = useState(site.announcementBarText || '');
  const [announcementEnabled, setAnnouncementEnabled] = useState(site.announcementBarEnabled ?? true);

  // Sync state when activeHero hydrates from MongoDB / CMSContext
  React.useEffect(() => {
    if (activeHero) {
      if (activeHero.headline) setHeroHeadline(activeHero.headline);
      if (activeHero.subheadline) setHeroSubheadline(activeHero.subheadline);
      if (activeHero.backgroundUrl) setHeroImage(activeHero.backgroundUrl);
    }
  }, [activeHero?.id, activeHero?.backgroundUrl, activeHero?.headline, activeHero?.subheadline]);

  // Sync site state when hydrated
  React.useEffect(() => {
    if (site) {
      if (site.announcementBarText !== undefined) setAnnouncementText(site.announcementBarText);
      if (site.announcementBarEnabled !== undefined) setAnnouncementEnabled(site.announcementBarEnabled);
      if (site.phone) setPhone(site.phone);
      if (site.email) setEmail(site.email);
      if (site.address) setAddress(site.address);
      if (site.workingHours) setWorkingHours(site.workingHours);
    }
  }, [site?.announcementBarText, site?.announcementBarEnabled, site?.phone, site?.email, site?.address, site?.workingHours]);

  // About Form State
  const [aboutStory, setAboutStory] = useState(
    'Founded under the vision of providing an uncompromising grooming sanctuary, RohitRoyal elevates everyday grooming into a transcendental luxury experience.'
  );

  // Lookbook / Portfolio State
  const [isAddLookbookOpen, setIsAddLookbookOpen] = useState(false);
  const [lookbookTitle, setLookbookTitle] = useState('');
  const [lookbookCategory, setLookbookCategory] = useState('Hair Architecture');
  const [lookbookPrice, setLookbookPrice] = useState(1200);
  const [lookbookFaceShape, setLookbookFaceShape] = useState('Oval, Square & Sharp Jawline');
  const [lookbookTip, setLookbookTip] = useState('Pair with sea salt spray for textured matte finish.');
  const [lookbookImage, setLookbookImage] = useState('https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=800');

  // Contact State
  const [phone, setPhone] = useState(site.phone || '+91 98765 43210');
  const [email, setEmail] = useState(site.email || 'hello@rohitroyal.com');
  const [address, setAddress] = useState(site.address || 'Block A, Inner Circle, Connaught Place, New Delhi — 110001');
  const [workingHours, setWorkingHours] = useState(site.workingHours || 'Mon–Sun: 09:00 AM – 09:30 PM');

  // File to base64 helper
  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.validation('File size exceeds limit', 'Please select an image smaller than 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
        toast.upload('Image uploaded successfully!', 'Your image has been saved and linked to the selected section.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveHome = async (e: React.FormEvent) => {
    e.preventDefault();
    setHomeSaveState('saving');
    const toastId = toast.loading('Saving changes...', 'Your changes are being processed.');

    try {
      const updatedHero = {
        ...activeHero,
        headline: heroHeadline,
        subheadline: heroSubheadline,
        backgroundUrl: heroImage,
        status: 'published' as const,
        updatedAt: new Date().toISOString()
      };
      const updatedHeroes = heroes.map(h => h.id === activeHero.id ? updatedHero : h);
      const updatedSite = {
        ...site,
        announcementBarText: announcementText,
        announcementBarEnabled: announcementEnabled,
        updatedAt: new Date().toISOString()
      };

      updateHero(activeHero.id, updatedHero);
      updateSite(updatedSite);

      // Persist to MongoDB with acknowledgement
      const [res1, res2] = await Promise.all([
        saveToDB('rr_cms_heroes', updatedHeroes),
        saveToDB('rr_cms_site', updatedSite)
      ]);

      if (res1 && res2) {
        setHomeSaveState('saved');
        toast.publish(
          'Published successfully!',
          'Your latest content is now available on the public website.',
          toastId
        );
        setTimeout(() => setHomeSaveState('idle'), 3000);
      } else {
        setHomeSaveState('error');
        toast.error('Unable to save changes.', 'Something went wrong. Please try again.', toastId);
      }
    } catch (err: any) {
      setHomeSaveState('error');
      if (!navigator.onLine) {
        toast.network('Connection interrupted.', 'Please check your internet connection and try again.', toastId);
      } else {
        toast.error('Unable to save changes.', 'Something went wrong. Please try again.', toastId);
      }
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSaveState('saving');
    const toastId = toast.loading('Saving changes...', 'Your changes are being processed.');

    try {
      const updatedSite = { ...site, phone, email, address, workingHours, updatedAt: new Date().toISOString() };
      updateSite(updatedSite);
      const success = await saveToDB('rr_cms_site', updatedSite);

      if (success) {
        setContactSaveState('saved');
        toast.success(
          'Changes saved successfully!',
          'Your changes have been securely saved to the database.',
          toastId
        );
        setTimeout(() => setContactSaveState('idle'), 3000);
      } else {
        setContactSaveState('error');
        toast.error('Unable to save changes.', 'Something went wrong. Please try again.', toastId);
      }
    } catch (err: any) {
      setContactSaveState('error');
      if (!navigator.onLine) {
        toast.network('Connection interrupted.', 'Please check your internet connection and try again.', toastId);
      } else {
        toast.error('Unable to save changes.', 'Something went wrong. Please try again.', toastId);
      }
    }
  };

  const handleAddLookbookItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookbookTitle) {
      toast.validation('Please check your inputs.', 'Please provide a title for the lookbook item.');
      return;
    }
    addGalleryItem({
      title: lookbookTitle,
      type: 'portfolio',
      status: 'published',
      tags: [lookbookCategory, lookbookFaceShape],
      category: lookbookCategory,
      imageUrl: lookbookImage,
      description: `${lookbookFaceShape} • ${lookbookTip} • ₹${lookbookPrice}`,
      sortOrder: gallery.length + 1
    });
    setIsAddLookbookOpen(false);
    setLookbookTitle('');
    toast.publish('Published successfully!', 'Lookbook item added to public portfolio.');
  };

  const handleDeleteLookbook = (id: string) => {
    if (confirm('Delete this lookbook style?')) {
      deleteGalleryItem(id);
      toast.delete('Deleted successfully!', 'The selected content has been removed.');
    }
  };

  const handleSaveAbout = async () => {
    setAboutSaveState('saving');
    const toastId = toast.loading('Saving changes...', 'Your changes are being processed.');
    try {
      const updatedSite = { ...site, aboutStory, updatedAt: new Date().toISOString() };
      updateSite(updatedSite);
      const success = await saveToDB('rr_cms_site', updatedSite);
      if (success) {
        setAboutSaveState('saved');
        toast.success(
          'Changes saved successfully!',
          'About page story has been securely saved to the database.',
          toastId
        );
        setTimeout(() => setAboutSaveState('idle'), 3000);
      } else {
        setAboutSaveState('error');
        toast.error('Unable to save changes.', 'Something went wrong. Please try again.', toastId);
      }
    } catch {
      setAboutSaveState('error');
      toast.error('Unable to save changes.', 'Something went wrong. Please try again.', toastId);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Globe className="w-6 h-6 text-[#00D2FF]" /> Dynamic Pages & Sections CMS
          </h1>
          <p className="text-neutral-500 text-sm mt-1">
            Realtime control of Home, Services, Portfolio, About, and Contact pages with instant image upload/replace/delete.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Real-Time MongoDB Sync Active</span>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-2 overflow-x-auto">
        {[
          { key: 'HOME', label: '1. Home Page', icon: Layout },
          { key: 'SERVICES', label: '2. Services Menu', icon: Scissors },
          { key: 'PORTFOLIO', label: '3. Portfolio / Lookbook', icon: ImageIcon },
          { key: 'ABOUT', label: '4. About & Legacy', icon: BookOpen },
          { key: 'CONTACT', label: '5. Studios & Contact', icon: Phone }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-[#0066FF] text-white shadow-md'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ────────────────── TAB 1: HOME PAGE ────────────────── */}
      {activeTab === 'HOME' && (
        <form onSubmit={handleSaveHome} className="bg-white dark:bg-[#161616] p-6 sm:p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-6">
          <div className="border-b border-neutral-100 dark:border-neutral-800 pb-4">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Home Page Hero & Top Announcement</h2>
            <p className="text-xs text-neutral-500 mt-0.5">Control the top banners, title typography, and background imagery.</p>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Announcement Ribbon Text</label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={announcementText}
                  onChange={e => setAnnouncementText(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white text-xs"
                />
                <button
                  type="button"
                  onClick={() => setAnnouncementEnabled(!announcementEnabled)}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase ${
                    announcementEnabled ? 'bg-emerald-500 text-black' : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500'
                  }`}
                >
                  {announcementEnabled ? 'Active' : 'Disabled'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Hero Main Headline</label>
                <input
                  type="text"
                  value={heroHeadline}
                  onChange={e => setHeroHeadline(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Hero Subtitle</label>
                <input
                  type="text"
                  value={heroSubheadline}
                  onChange={e => setHeroSubheadline(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white text-xs"
                />
              </div>
            </div>

            {/* Hero Image Upload, Replace & Delete */}
            <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-3 bg-neutral-50 dark:bg-neutral-900/60">
              <label className="block text-neutral-700 dark:text-neutral-300 font-semibold">Hero Background Image (Optional Custom Photo)</label>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                {heroImage ? (
                  <div className="relative w-36 h-24 rounded-xl overflow-hidden border border-neutral-300 dark:border-neutral-700 shrink-0">
                    <img src={heroImage} alt="Hero" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-36 h-24 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-neutral-400 text-[10px] shrink-0">
                    Default Kinetic Canvas
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer px-4 py-2 rounded-xl bg-[#0066FF] hover:bg-blue-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm">
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{heroImage ? 'Replace Image' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => handleImageFile(e, setHeroImage)}
                      className="hidden"
                    />
                  </label>

                  {heroImage && (
                    <button
                      type="button"
                      onClick={() => setHeroImage('')}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Image</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <CMSSaveButton
              state={homeSaveState}
              idleText="Save Home Page Changes"
              savingText="Saving Changes..."
              savedText="Home Page Published!"
            />
          </div>
        </form>
      )}

      {/* ────────────────── TAB 2: SERVICES ────────────────── */}
      {activeTab === 'SERVICES' && (
        <div className="bg-white dark:bg-[#161616] p-6 sm:p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Services Catalog & Pricing Menu</h2>
              <p className="text-xs text-neutral-500 mt-0.5">Currently cataloging {cmsServices.length} active haute grooming services.</p>
            </div>
            <a
              href="/cms/services"
              className="px-4 py-2 bg-[#0066FF] text-white font-bold text-xs rounded-xl uppercase tracking-wider flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>Full Services & Pricing Editor</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cmsServices.slice(0, 6).map(srv => (
              <div key={srv.id} className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center gap-3 bg-neutral-50 dark:bg-neutral-900">
                <img src={srv.imageUrl} alt={srv.name} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                <div className="overflow-hidden">
                  <h4 className="font-bold text-xs text-neutral-900 dark:text-white truncate">{srv.name}</h4>
                  <p className="text-[11px] text-[#0066FF] font-semibold mt-0.5">₹{srv.price} • {srv.durationMinutes} mins</p>
                  <span className="text-[10px] text-neutral-500 block truncate">{srv.shortDescription || srv.description}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ────────────────── TAB 3: PORTFOLIO & LOOKBOOK ────────────────── */}
      {activeTab === 'PORTFOLIO' && (
        <div className="bg-white dark:bg-[#161616] p-6 sm:p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Signature Lookbook & Cranial Match Portfolio</h2>
              <p className="text-xs text-neutral-500 mt-0.5">Upload photos, face shape recommendations, and maintenance advice for portfolio items.</p>
            </div>
            <button
              onClick={() => setIsAddLookbookOpen(true)}
              className="px-4 py-2 bg-[#0066FF] text-white font-bold text-xs rounded-xl uppercase tracking-wider flex items-center gap-1.5 self-start sm:self-auto shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Lookbook Style</span>
            </button>
          </div>

          {/* Add Lookbook Item Modal */}
          {isAddLookbookOpen && (
            <form onSubmit={handleAddLookbookItem} className="p-5 rounded-2xl border border-blue-500/30 bg-blue-50/50 dark:bg-blue-950/20 space-y-4 text-xs">
              <h3 className="font-bold text-sm text-neutral-900 dark:text-white">Add New Signature Hairstyle / Portfolio Asset</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Style Name</label>
                  <input
                    type="text"
                    required
                    value={lookbookTitle}
                    onChange={e => setLookbookTitle(e.target.value)}
                    placeholder="e.g. Royal Textured Crop & Low Fade"
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <input
                    type="text"
                    value={lookbookCategory}
                    onChange={e => setLookbookCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Recommended Facial Profile</label>
                  <input
                    type="text"
                    value={lookbookFaceShape}
                    onChange={e => setLookbookFaceShape(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Price (₹)</label>
                  <input
                    type="number"
                    value={lookbookPrice}
                    onChange={e => setLookbookPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Stylist Tip & Routine</label>
                <input
                  type="text"
                  value={lookbookTip}
                  onChange={e => setLookbookTip(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                />
              </div>

              {/* Lookbook Image Picker */}
              <div className="flex items-center gap-4 pt-1">
                <img src={lookbookImage} alt="Preview" className="w-16 h-16 rounded-xl object-cover shrink-0 border" />
                <label className="cursor-pointer px-4 py-2 rounded-xl bg-neutral-800 text-white font-bold text-xs flex items-center gap-1.5">
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Choose / Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handleImageFile(e, setLookbookImage)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#0066FF] text-white font-bold">
                  Save to Portfolio
                </button>
                <button type="button" onClick={() => setIsAddLookbookOpen(false)} className="px-4 py-2.5 rounded-xl bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 font-semibold">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Portfolio Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {gallery.map(item => (
              <div key={item.id} className="rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-neutral-50 dark:bg-neutral-900 group">
                <div className="relative h-44 overflow-hidden">
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <button
                    onClick={() => handleDeleteLookbook(item.id)}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-600 text-white shadow-md hover:bg-rose-700 transition-colors"
                    title="Delete Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-4 space-y-1">
                  <span className="text-[10px] font-bold text-[#0066FF] uppercase tracking-wider">{item.category}</span>
                  <h4 className="font-bold text-sm text-neutral-900 dark:text-white truncate">{item.title}</h4>
                  <p className="text-xs text-neutral-500 line-clamp-2">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ────────────────── TAB 4: ABOUT PAGE ────────────────── */}
      {activeTab === 'ABOUT' && (
        <div className="bg-white dark:bg-[#161616] p-6 sm:p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-6">
          <div className="border-b border-neutral-100 dark:border-neutral-800 pb-4">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">About Page Story & Brand Pillars</h2>
            <p className="text-xs text-neutral-500 mt-0.5">Control the heritage description, sterilization standards, and salon philosophy.</p>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Brand Vision & Narrative</label>
              <textarea
                rows={4}
                value={aboutStory}
                onChange={e => setAboutStory(e.target.value)}
                className="w-full p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white text-xs leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 space-y-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h4 className="font-bold text-sm text-neutral-900 dark:text-white">Artisanal Craftsmanship</h4>
                <p className="text-xs text-neutral-500">Hand-selected master stylists specialized in cranial alignment and holistic scalp therapy.</p>
              </div>

              <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 space-y-2">
                <Shield className="w-5 h-5 text-emerald-500" />
                <h4 className="font-bold text-sm text-neutral-900 dark:text-white">Hospital-Grade Hygiene</h4>
                <p className="text-xs text-neutral-500">Individual single-use sealed kits, UV autoclaved razor housings, medical organic preparations.</p>
              </div>

              <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 space-y-2">
                <Star className="w-5 h-5 text-[#0066FF]" />
                <h4 className="font-bold text-sm text-neutral-900 dark:text-white">Punctuality Guarantee</h4>
                <p className="text-xs text-neutral-500">Zero queueing. Digital cloud locks your appointment slot with no overlaps.</p>
              </div>
            </div>

            <CMSSaveButton
              state={aboutSaveState}
              onClick={handleSaveAbout}
              idleText="Update About Content"
              savingText="Saving Changes..."
              savedText="About Story Saved!"
            />
          </div>
        </div>
      )}

      {/* ────────────────── TAB 5: CONTACT & STUDIOS ────────────────── */}
      {activeTab === 'CONTACT' && (
        <form onSubmit={handleSaveContact} className="bg-white dark:bg-[#161616] p-6 sm:p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-6">
          <div className="border-b border-neutral-100 dark:border-neutral-800 pb-4">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Studio Address, Telephony & Concierge Desk</h2>
            <p className="text-xs text-neutral-500 mt-0.5">Control live public footer and contact details.</p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Direct Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Concierge Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Flagship Studio Physical Address</label>
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Working & Operating Hours</label>
              <input
                type="text"
                value={workingHours}
                onChange={e => setWorkingHours(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
              />
            </div>

            <CMSSaveButton
              state={contactSaveState}
              idleText="Save Contact & Studios"
              savingText="Saving Changes..."
              savedText="Contact Info Saved!"
            />
          </div>
        </form>
      )}

    </div>
  );
}
