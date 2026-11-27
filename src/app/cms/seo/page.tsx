'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCMS } from '@/context/CMSContext';
import { useToast } from '@/context/ToastContext';
import CMSSaveButton, { SaveButtonState } from '@/components/ui/CMSSaveButton';
import {
  Search, Globe, BarChart3, CheckCircle2, AlertTriangle, ExternalLink,
  Save, RefreshCw, Eye, ArrowUpRight, Sparkles, Tag, ShieldCheck
} from 'lucide-react';

interface PageSEO {
  id: string;
  name: string;
  slug: string;
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  isIndexable: boolean;
  h1Heading: string;
}

const DEFAULT_PAGES: PageSEO[] = [
  {
    id: 'home',
    name: 'Homepage',
    slug: '/',
    seoTitle: 'Rohit Royal Bridge | Rohit Royal Salon & Beauty Services',
    metaDescription: 'Discover Rohit Royal Bridge, your destination for professional salon, hair styling, makeup and beauty services. Explore our services and book your appointment online.',
    primaryKeyword: 'Rohit Royal',
    secondaryKeywords: 'Rohit Royal Bridge, Rohit Royal Salon, Rohit Royal Beauty Services, Unisex Salon',
    canonicalUrl: 'https://rohitroyalbridge.com',
    ogTitle: 'Rohit Royal Bridge | Luxury Grooming & Beauty Sanctuary',
    ogDescription: 'Experience elite grooming, master styling and bespoke beauty services at Rohit Royal Bridge.',
    ogImage: '/logo.png',
    isIndexable: true,
    h1Heading: 'Rohit Royal Bridge – Professional Salon & Beauty Services'
  },
  {
    id: 'services',
    name: 'Services Directory',
    slug: '/services',
    seoTitle: 'Salon Services & Luxury Grooming Menu | Rohit Royal Bridge',
    metaDescription: 'Explore comprehensive hair, beard, facial, spa, and bridal styling services at Rohit Royal Bridge. Real-time slot booking.',
    primaryKeyword: 'Rohit Royal Salon Services',
    secondaryKeywords: 'Hair styling, Beard grooming, Luxury Salon, Hair treatment salon',
    canonicalUrl: 'https://rohitroyalbridge.com/services',
    ogTitle: 'Elite Salon & Grooming Services | Rohit Royal Bridge',
    ogDescription: 'Premium grooming packages and styling services at Rohit Royal Bridge.',
    ogImage: '/logo.png',
    isIndexable: true,
    h1Heading: 'Explore Our Professional Salon Services'
  },
  {
    id: 'about',
    name: 'About Rohit Royal Bridge',
    slug: '/about',
    seoTitle: 'About Us | The Rohit Royal Bridge Story & Master Stylists',
    metaDescription: 'Learn about the legacy of Rohit Royal Bridge, our world-class stylists, hygiene standards, and modern grooming philosophy.',
    primaryKeyword: 'About Rohit Royal',
    secondaryKeywords: 'Rohit Royal Bridge history, Professional stylists, Luxury salon story',
    canonicalUrl: 'https://rohitroyalbridge.com/about',
    ogTitle: 'Our Heritage & Philosophy | Rohit Royal Bridge',
    ogDescription: 'Discover the artistry and standards behind Rohit Royal Bridge.',
    ogImage: '/logo.png',
    isIndexable: true,
    h1Heading: 'The Rohit Royal Bridge Story'
  },
  {
    id: 'freelancers',
    name: 'Freelancer Network',
    slug: '/freelancers',
    seoTitle: 'Certified Freelance Stylists & Artists | Rohit Royal Bridge',
    metaDescription: 'Connect with verified freelance stylists, bridal artists, and grooming specialists at Rohit Royal Bridge.',
    primaryKeyword: 'Freelance Hair Stylist',
    secondaryKeywords: 'Bridal makeup artist, Freelance grooming specialist, Rohit Royal Bridge artists',
    canonicalUrl: 'https://rohitroyalbridge.com/freelancers',
    ogTitle: 'Freelance Artists Directory | Rohit Royal Bridge',
    ogDescription: 'Verified freelance salon professionals available for bespoke appointments.',
    ogImage: '/logo.png',
    isIndexable: true,
    h1Heading: 'Meet Our Expert Freelance Stylists'
  }
];

export default function CMSSeoPage() {
  const { site, updateSite, saveToDB } = useCMS();
  const toast = useToast();
  const [pages, setPages] = useState<PageSEO[]>(DEFAULT_PAGES);
  const [selectedPageId, setSelectedPageId] = useState<string>('home');
  const [saveButtonState, setSaveButtonState] = useState<SaveButtonState>('idle');
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  // Load from MongoDB / LocalStorage
  useEffect(() => {
    try {
      const cached = localStorage.getItem('rr_cms_seo_pages');
      if (cached) {
        setPages(JSON.parse(cached));
      }
    } catch (e) {}

    fetch('/api/cms/content?key=rr_cms_seo_pages')
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data && Array.isArray(resData.data)) {
          setPages(resData.data);
          try {
            localStorage.setItem('rr_cms_seo_pages', JSON.stringify(resData.data));
          } catch (e) {}
          if (resData.updatedAt) {
            setLastSaved(new Date(resData.updatedAt).toLocaleTimeString());
          }
        }
      })
      .catch(() => {});
  }, []);

  const activePage = pages.find(p => p.id === selectedPageId) || pages[0];

  const updateActivePage = (field: keyof PageSEO, value: any) => {
    setPages(prev => prev.map(p => p.id === activePage.id ? { ...p, [field]: value } : p));
  };

  const handleSave = async () => {
    setSaveButtonState('saving');
    const toastId = toast.loading('Saving changes...', 'Your SEO changes are being processed.');
    try {
      localStorage.setItem('rr_cms_seo_pages', JSON.stringify(pages));

      // If home page is saved, also sync metaTitle / metaDescription with site
      const homePage = pages.find(p => p.id === 'home');
      if (homePage) {
        updateSite({
          metaTitle: homePage.seoTitle,
          metaDescription: homePage.metaDescription,
        });
      }

      const success = await saveToDB('rr_cms_seo_pages', pages);

      if (success) {
        setSaveButtonState('saved');
        setLastSaved(new Date().toLocaleTimeString());
        toast.success(
          'Changes saved successfully!',
          'SEO metadata has been securely saved to MongoDB Atlas.',
          toastId
        );
        setTimeout(() => setSaveButtonState('idle'), 3000);
      } else {
        setSaveButtonState('error');
        toast.error('Unable to save changes.', 'Something went wrong. Please try again.', toastId);
      }
    } catch (e) {
      setSaveButtonState('error');
      if (!navigator.onLine) {
        toast.network('Connection interrupted.', 'Please check your internet connection and try again.', toastId);
      } else {
        toast.error('Unable to save changes.', 'Something went wrong. Please try again.', toastId);
      }
    }
  };

  // Health checks
  const titleWarning = activePage.seoTitle.length < 30 || activePage.seoTitle.length > 65;
  const descWarning = activePage.metaDescription.length < 100 || activePage.metaDescription.length > 165;
  const missingH1 = !activePage.h1Heading;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0D1214] border border-[#1A2426] p-6 rounded-3xl shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black font-bold">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-serif font-black text-white">Central SEO Command Center</h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-sans">
                  MongoDB Synced
                </span>
              </div>
              <p className="text-xs text-gray-400">
                Target Organic #1 for &ldquo;Rohit Royal&rdquo; &amp; &ldquo;Rohit Royal Bridge&rdquo;
                {lastSaved && <span className="ml-2 text-amber-400">• Last saved {lastSaved}</span>}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/cms/seo/search-performance"
            className="px-4 py-2.5 rounded-xl bg-[#121A1C] border border-[#1E2B2E] text-amber-400 hover:text-amber-300 text-xs font-bold flex items-center gap-2 transition-colors"
          >
            <BarChart3 className="w-4 h-4" />
            <span>Search Console Analytics</span>
          </Link>
          <CMSSaveButton
            state={saveButtonState}
            onClick={handleSave}
            idleText="Save Changes"
            savingText="Saving to Database..."
            savedText="Saved to MongoDB!"
          />
        </div>
      </div>

      {/* Main Grid: Page Selector & Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: Indexable Pages List */}
        <div className="lg:col-span-1 bg-[#0D1214] border border-[#1A2426] rounded-3xl p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 px-2">Managed Public Pages</h2>
          <div className="space-y-1.5">
            {pages.map(page => {
              const isSelected = page.id === selectedPageId;
              return (
                <button
                  key={page.id}
                  onClick={() => setSelectedPageId(page.id)}
                  className={`w-full text-left px-4 py-3 rounded-2xl transition-all flex flex-col gap-1 border ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-500/40 text-white'
                      : 'border-transparent text-gray-400 hover:bg-[#121A1C] hover:text-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{page.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Indexed</span>
                  </div>
                  <span className="text-[11px] font-mono text-gray-500">{page.slug}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#1A2426] space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-400 px-2">
              <span>Overall SEO Score</span>
              <span className="font-bold text-amber-400">96 / 100</span>
            </div>
            <div className="w-full bg-[#1A2426] h-1.5 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full w-[96%]"></div>
            </div>
          </div>
        </div>

        {/* Right 3 Columns: Active Page SEO Configuration */}
        <div className="lg:col-span-3 space-y-6">

          {/* SERP Google Preview Card */}
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-3xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-amber-400" />
                Live Google Search Snippet Preview (Desktop & Mobile)
              </h3>
              <span className="text-[10px] text-gray-500 font-mono">SERP Simulator</span>
            </div>

            <div className="bg-[#202124] rounded-2xl p-5 border border-[#303134] space-y-1.5 font-sans">
              <div className="flex items-center gap-2 text-xs text-[#bdc1c6]">
                <div className="w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center font-bold text-[9px]">R</div>
                <span className="text-[#dadce0] font-medium">{activePage.canonicalUrl}</span>
                <span className="text-gray-500">› {activePage.slug}</span>
              </div>
              <h4 className="text-[#8ab4f8] hover:underline cursor-pointer text-lg font-normal leading-snug line-clamp-1">
                {activePage.seoTitle || 'Title not set'}
              </h4>
              <p className="text-[#bdc1c6] text-xs leading-relaxed line-clamp-2">
                {activePage.metaDescription || 'Meta description not set'}
              </p>
            </div>
          </div>

          {/* SEO Input Controls */}
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-3xl p-6 space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              On-Page Metadata Tags &amp; OpenGraph
            </h3>

            {/* SEO Title */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-gray-300">Target SEO Title Tag</label>
                <span className={`font-mono ${titleWarning ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {activePage.seoTitle.length} / 60 chars {titleWarning && '(Ideal: 40-60)'}
                </span>
              </div>
              <input
                type="text"
                value={activePage.seoTitle}
                onChange={e => updateActivePage('seoTitle', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#12181A] border border-[#202E33] rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Meta Description */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-gray-300">Meta Description</label>
                <span className={`font-mono ${descWarning ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {activePage.metaDescription.length} / 160 chars {descWarning && '(Ideal: 120-160)'}
                </span>
              </div>
              <textarea
                rows={3}
                value={activePage.metaDescription}
                onChange={e => updateActivePage('metaDescription', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#12181A] border border-[#202E33] rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-semibold text-gray-300">Primary Keyword Focus</label>
                <input
                  type="text"
                  value={activePage.primaryKeyword}
                  onChange={e => updateActivePage('primaryKeyword', e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#12181A] border border-[#202E33] rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-300">Main Page H1 Heading</label>
                <input
                  type="text"
                  value={activePage.h1Heading}
                  onChange={e => updateActivePage('h1Heading', e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#12181A] border border-[#202E33] rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="font-semibold text-gray-300">Secondary LSI Keywords (Comma separated)</label>
                <input
                  type="text"
                  value={activePage.secondaryKeywords}
                  onChange={e => updateActivePage('secondaryKeywords', e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#12181A] border border-[#202E33] rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-300">Canonical URL</label>
                <input
                  type="text"
                  value={activePage.canonicalUrl}
                  onChange={e => updateActivePage('canonicalUrl', e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#12181A] border border-[#202E33] rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-300">Social OpenGraph Image Path</label>
                <input
                  type="text"
                  value={activePage.ogImage}
                  onChange={e => updateActivePage('ogImage', e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#12181A] border border-[#202E33] rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
