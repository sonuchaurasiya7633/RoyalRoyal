// ==============================================================================
// RRB SALON — CMS CONTEXT (Full in-memory + localStorage persistence)
// ==============================================================================
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CMSSite, CMSHero, CMSService, CMSGalleryItem, CMSTestimonial,
  CMSBlog, CMSFAQ, CMSStaffProfile, CMSPackage, CMSOffer, CMSMediaItem,
} from '@/types/cms';
import {
  FreelancerApplication, FreelancerProfile, FreelancerAvailability, FreelancerPayout
} from '@/types/cms';
import {
  INITIAL_CMS_SITE, INITIAL_CMS_HEROES, INITIAL_CMS_SERVICES, INITIAL_CMS_GALLERY,
  INITIAL_CMS_TESTIMONIALS, INITIAL_CMS_BLOGS, INITIAL_CMS_FAQS,
  INITIAL_CMS_STAFF, INITIAL_CMS_PACKAGES, INITIAL_CMS_OFFERS,
} from '@/data/cmsData';
import { generateId } from '@/lib/utils';

interface CMSContextType {
  // Site settings
  site: CMSSite;
  updateSite: (data: Partial<CMSSite>) => void;

  // Heroes
  heroes: CMSHero[];
  addHero: (data: Omit<CMSHero, 'id' | 'updatedAt'>) => void;
  updateHero: (id: string, data: Partial<CMSHero>) => void;
  deleteHero: (id: string) => void;

  // CMS Services
  cmsServices: CMSService[];
  addCMSService: (data: Omit<CMSService, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCMSService: (id: string, data: Partial<CMSService>) => void;
  deleteCMSService: (id: string) => void;

  // Gallery
  gallery: CMSGalleryItem[];
  addGalleryItem: (data: Omit<CMSGalleryItem, 'id' | 'createdAt'>) => void;
  updateGalleryItem: (id: string, data: Partial<CMSGalleryItem>) => void;
  deleteGalleryItem: (id: string) => void;

  // Testimonials
  testimonials: CMSTestimonial[];
  addTestimonial: (data: Omit<CMSTestimonial, 'id' | 'createdAt'>) => void;
  updateTestimonial: (id: string, data: Partial<CMSTestimonial>) => void;
  deleteTestimonial: (id: string) => void;

  // Blogs
  blogs: CMSBlog[];
  addBlog: (data: Omit<CMSBlog, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateBlog: (id: string, data: Partial<CMSBlog>) => void;
  deleteBlog: (id: string) => void;

  // FAQs
  faqs: CMSFAQ[];
  addFAQ: (data: Omit<CMSFAQ, 'id'>) => void;
  updateFAQ: (id: string, data: Partial<CMSFAQ>) => void;
  deleteFAQ: (id: string) => void;

  // Staff
  staffProfiles: CMSStaffProfile[];
  addStaff: (data: Omit<CMSStaffProfile, 'id'>) => void;
  updateStaff: (id: string, data: Partial<CMSStaffProfile>) => void;
  deleteStaff: (id: string) => void;

  // Packages
  packages: CMSPackage[];
  addPackage: (data: Omit<CMSPackage, 'id'>) => void;
  updatePackage: (id: string, data: Partial<CMSPackage>) => void;
  deletePackage: (id: string) => void;

  // Offers
  offers: CMSOffer[];
  addOffer: (data: Omit<CMSOffer, 'id' | 'createdAt'>) => void;
  updateOffer: (id: string, data: Partial<CMSOffer>) => void;
  deleteOffer: (id: string) => void;

  // Media
  media: CMSMediaItem[];
  addMedia: (data: Omit<CMSMediaItem, 'id'>) => void;
  deleteMedia: (id: string) => void;

  // Freelancer Applications
  freelancerApplications: FreelancerApplication[];
  submitFreelancerApplication: (data: Omit<FreelancerApplication, 'id' | 'applicationNumber' | 'createdAt' | 'updatedAt' | 'status' | 'adminNotes' | 'commissionRate'>) => FreelancerApplication;
  updateApplicationStatus: (id: string, status: FreelancerApplication['status'], note?: string, reason?: string) => void;
  setCommissionRate: (id: string, rate: number) => void;

  // Freelancer Profiles
  freelancerProfiles: FreelancerProfile[];
  updateFreelancerProfile: (id: string, data: Partial<FreelancerProfile>) => void;

  // Availability
  availabilities: FreelancerAvailability[];
  setAvailability: (data: Omit<FreelancerAvailability, 'id'>) => void;

  // Payouts
  payouts: FreelancerPayout[];
  requestPayout: (freelancerId: string, amount: number, bankDetails: string) => void;
  updatePayoutStatus: (id: string, status: FreelancerPayout['status']) => void;

  // Real-Time Synchronization Status
  syncStatus: 'CONNECTED' | 'SYNCING' | 'RECONNECTING' | 'DISCONNECTED';
  lastSyncedAt: Date | null;
  saveToDB: (key: string, data: any) => Promise<boolean>;
}

const CMSContext = createContext<CMSContextType | undefined>(undefined);

function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}

function saveToStorage<T>(key: string, value: T) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

export function CMSProvider({ children }: { children: React.ReactNode }) {
  const [site, setSite] = useState<CMSSite>(INITIAL_CMS_SITE);
  const [heroes, setHeroes] = useState<CMSHero[]>(INITIAL_CMS_HEROES);
  const [cmsServices, setCmsServices] = useState<CMSService[]>(INITIAL_CMS_SERVICES);
  const [gallery, setGallery] = useState<CMSGalleryItem[]>(INITIAL_CMS_GALLERY);
  const [testimonials, setTestimonials] = useState<CMSTestimonial[]>(INITIAL_CMS_TESTIMONIALS);
  const [blogs, setBlogs] = useState<CMSBlog[]>(INITIAL_CMS_BLOGS);
  const [faqs, setFaqs] = useState<CMSFAQ[]>(INITIAL_CMS_FAQS);
  const [staffProfiles, setStaffProfiles] = useState<CMSStaffProfile[]>(INITIAL_CMS_STAFF);
  const [packages, setPackages] = useState<CMSPackage[]>(INITIAL_CMS_PACKAGES);
  const [offers, setOffers] = useState<CMSOffer[]>(INITIAL_CMS_OFFERS);
  const [media, setMedia] = useState<CMSMediaItem[]>([]);
  const [freelancerApplications, setFreelancerApplications] = useState<FreelancerApplication[]>([]);
  const [freelancerProfiles, setFreelancerProfiles] = useState<FreelancerProfile[]>([]);
  const [availabilities, setAvailabilities] = useState<FreelancerAvailability[]>([]);
  const [payouts, setPayouts] = useState<FreelancerPayout[]>([]);
  const [syncStatus, setSyncStatus] = useState<'CONNECTED' | 'SYNCING' | 'RECONNECTING' | 'DISCONNECTED'>('SYNCING');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  // Helper to dynamically apply and hydrate data from MongoDB / Real-time events
  const applyCMSData = useCallback((key: string, data: any) => {
    if (!data) return;
    if (key === 'rr_cms_site') {
      setSite(data);
      saveToStorage('rr_cms_site', data);
    } else if (key === 'rr_cms_settings') {
      setSite(prev => {
        const merged = {
          ...prev,
          siteName: data.salonName || data.siteName || prev.siteName,
          salonName: data.salonName || prev.salonName,
          tagline: data.tagline || prev.tagline,
          phone: data.phone || prev.phone,
          email: data.email || prev.email,
          address: data.address || prev.address,
          workingHours: data.openingHours || data.workingHours || prev.workingHours,
          openingHours: data.openingHours || prev.openingHours,
          taxRate: data.taxRate ?? prev.taxRate,
          bookingDepositPercent: data.bookingDepositPercent ?? prev.bookingDepositPercent,
          enableOnlinePayments: data.enableOnlinePayments ?? prev.enableOnlinePayments,
          metaTitle: data.metaTitle || prev.metaTitle,
          metaDescription: data.metaDescription || prev.metaDescription,
        };
        saveToStorage('rr_cms_site', merged);
        return merged;
      });
    } else if (key === 'rr_cms_heroes') {
      setHeroes(data);
      saveToStorage('rr_cms_heroes', data);
    } else if (key === 'rr_cms_services') {
      setCmsServices(data);
      saveToStorage('rr_cms_services', data);
    } else if (key === 'rr_cms_gallery') {
      setGallery(data);
      saveToStorage('rr_cms_gallery', data);
    } else if (key === 'rr_cms_testimonials') {
      setTestimonials(data);
      saveToStorage('rr_cms_testimonials', data);
    } else if (key === 'rr_cms_blogs') {
      setBlogs(data);
      saveToStorage('rr_cms_blogs', data);
    } else if (key === 'rr_cms_faqs') {
      setFaqs(data);
      saveToStorage('rr_cms_faqs', data);
    } else if (key === 'rr_cms_staff') {
      setStaffProfiles(data);
      saveToStorage('rr_cms_staff', data);
    } else if (key === 'rr_cms_packages') {
      setPackages(data);
      saveToStorage('rr_cms_packages', data);
    } else if (key === 'rr_cms_offers') {
      setOffers(data);
      saveToStorage('rr_cms_offers', data);
    } else if (key === 'rr_cms_media') {
      setMedia(data);
      saveToStorage('rr_cms_media', data);
    }
    setLastSyncedAt(new Date());
  }, []);

  useEffect(() => {
    // 1. Initial instant load from storage
    const initialSite = loadFromStorage('rr_cms_site', INITIAL_CMS_SITE);
    const cachedSettings = loadFromStorage<any>('rr_cms_settings', null);
    if (cachedSettings) {
      setSite({
        ...initialSite,
        siteName: cachedSettings.salonName || cachedSettings.siteName || initialSite.siteName,
        salonName: cachedSettings.salonName || initialSite.salonName,
        tagline: cachedSettings.tagline || initialSite.tagline,
        phone: cachedSettings.phone || initialSite.phone,
        email: cachedSettings.email || initialSite.email,
        address: cachedSettings.address || initialSite.address,
        workingHours: cachedSettings.openingHours || cachedSettings.workingHours || initialSite.workingHours,
        openingHours: cachedSettings.openingHours || initialSite.openingHours,
        taxRate: cachedSettings.taxRate ?? initialSite.taxRate,
        bookingDepositPercent: cachedSettings.bookingDepositPercent ?? initialSite.bookingDepositPercent,
        enableOnlinePayments: cachedSettings.enableOnlinePayments ?? initialSite.enableOnlinePayments,
        metaTitle: cachedSettings.metaTitle || initialSite.metaTitle,
        metaDescription: cachedSettings.metaDescription || initialSite.metaDescription,
      });
    } else {
      setSite(initialSite);
    }
    setHeroes(loadFromStorage('rr_cms_heroes', INITIAL_CMS_HEROES));
    setCmsServices(loadFromStorage('rr_cms_services', INITIAL_CMS_SERVICES));
    setGallery(loadFromStorage('rr_cms_gallery', INITIAL_CMS_GALLERY));
    setTestimonials(loadFromStorage('rr_cms_testimonials', INITIAL_CMS_TESTIMONIALS));
    setBlogs(loadFromStorage('rr_cms_blogs', INITIAL_CMS_BLOGS));
    setFaqs(loadFromStorage('rr_cms_faqs', INITIAL_CMS_FAQS));
    setStaffProfiles(loadFromStorage('rr_cms_staff', INITIAL_CMS_STAFF));
    setPackages(loadFromStorage('rr_cms_packages', INITIAL_CMS_PACKAGES));
    setOffers(loadFromStorage('rr_cms_offers', INITIAL_CMS_OFFERS));
    setMedia(loadFromStorage('rr_cms_media', []));
    setFreelancerApplications(loadFromStorage('rr_freelancer_apps', []));
    setFreelancerProfiles(loadFromStorage('rr_freelancer_profiles', []));
    setAvailabilities(loadFromStorage('rr_freelancer_avail', []));
    setPayouts(loadFromStorage('rr_freelancer_payouts', []));

    // 2. Fetch full current snapshot from MongoDB database
    const hydrateFromDB = () => {
      fetch('/api/cms/content')
        .then(res => res.json())
        .then(resData => {
          if (resData.success && resData.all) {
            Object.entries(resData.all).forEach(([k, v]) => applyCMSData(k, v));
            setSyncStatus('CONNECTED');
            setLastSyncedAt(new Date());
          }
        })
        .catch(() => {});
    };

    hydrateFromDB();

    // 3. Real-Time Server-Sent Events (SSE) stream listener
    let eventSource: EventSource | null = null;
    let reconnectTimeout: any = null;

    const connectSSE = () => {
      if (typeof window === 'undefined') return;
      try {
        eventSource = new EventSource('/api/realtime/events');
        eventSource.onopen = () => {
          setSyncStatus('CONNECTED');
          setLastSyncedAt(new Date());
        };
        eventSource.onmessage = (event) => {
          try {
            if (!event.data || event.data.startsWith(':')) return;
            const payload = JSON.parse(event.data);
            if (payload.type === 'CMS_CONTENT_UPDATED' || payload.status === 'CMS_CONTENT_UPDATED') {
              if (payload.key && payload.data) {
                applyCMSData(payload.key, payload.data);
              } else {
                hydrateFromDB();
              }
            }
          } catch (e) {}
        };
        eventSource.onerror = () => {
          setSyncStatus('RECONNECTING');
          if (eventSource) {
            eventSource.close();
            eventSource = null;
          }
          clearTimeout(reconnectTimeout);
          reconnectTimeout = setTimeout(connectSSE, 4000);
        };
      } catch (e) {
        setSyncStatus('RECONNECTING');
      }
    };

    connectSSE();

    // 4. Fallback Polling (every 10s) to guarantee zero desynchronization
    const pollInterval = setInterval(hydrateFromDB, 10000);

    return () => {
      if (eventSource) eventSource.close();
      clearTimeout(reconnectTimeout);
      clearInterval(pollInterval);
    };
  }, [applyCMSData]);

  // Async direct database persistence with write acknowledgement
  const saveToDB = async (key: string, data: any): Promise<boolean> => {
    try {
      saveToStorage(key, data);
      applyCMSData(key, data);
      const res = await fetch('/api/cms/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, data, value: data, updatedBy: 'CMS_ADMIN' })
      });
      const resJson = await res.json();
      if (resJson.success) {
        setLastSyncedAt(new Date());
        setSyncStatus('CONNECTED');
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to save to MongoDB:', err);
      return false;
    }
  };

  // Helper: update + persist to localStorage + MongoDB in realtime
  function update<T>(setter: React.Dispatch<React.SetStateAction<T>>, key: string, value: T) {
    setter(value);
    saveToStorage(key, value);
    // Persist to MongoDB database
    fetch('/api/cms/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, data: value, value })
    }).catch(() => {});
  }

  // ─── Site ─────────────────────────────────────────────────────────────────
  const updateSite = (data: Partial<CMSSite>) => {
    setSite(prev => {
      const updated = { ...prev, ...data, updatedAt: new Date().toISOString() };
      saveToStorage('rr_cms_site', updated);
      fetch('/api/cms/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'rr_cms_site', data: updated, value: updated })
      }).catch(() => {});
      return updated;
    });
  };

  // ─── Heroes ───────────────────────────────────────────────────────────────
  const addHero = (data: Omit<CMSHero, 'id' | 'updatedAt'>) => {
    const item: CMSHero = { ...data, id: generateId('hero'), updatedAt: new Date().toISOString() };
    setHeroes(prev => {
      const next = [...prev, item];
      saveToStorage('rr_cms_heroes', next);
      fetch('/api/cms/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'rr_cms_heroes', data: next, value: next })
      }).catch(() => {});
      return next;
    });
  };
  const updateHero = (id: string, data: Partial<CMSHero>) => {
    setHeroes(prev => {
      const exists = prev.some(h => h.id === id);
      let next: CMSHero[];
      if (exists) {
        next = prev.map(h => h.id === id ? { ...h, ...data, updatedAt: new Date().toISOString() } : h);
      } else {
        const newHero: CMSHero = {
          id: id || generateId('hero'),
          headline: data.headline || 'Luxury Grooming Redefined',
          subheadline: data.subheadline || 'Experience bespoke royal haircuts, master shaves & botanical spa therapy.',
          ctaPrimaryText: data.ctaPrimaryText || 'Book Royal Appointment',
          ctaPrimaryLink: data.ctaPrimaryLink || '/booking',
          ctaSecondaryText: data.ctaSecondaryText || 'Explore Signature Services',
          ctaSecondaryLink: data.ctaSecondaryLink || '#services',
          backgroundType: data.backgroundType || 'image',
          backgroundUrl: data.backgroundUrl || '/images/hero-banner.png',
          status: data.status || 'published',
          sortOrder: data.sortOrder || 1,
          updatedAt: new Date().toISOString(),
          ...data,
        };
        next = [newHero, ...prev];
      }
      saveToStorage('rr_cms_heroes', next);
      fetch('/api/cms/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'rr_cms_heroes', data: next, value: next })
      }).catch(() => {});
      return next;
    });
  };
  const deleteHero = (id: string) => {
    setHeroes(prev => {
      const next = prev.filter(h => h.id !== id);
      saveToStorage('rr_cms_heroes', next);
      fetch('/api/cms/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'rr_cms_heroes', data: next, value: next })
      }).catch(() => {});
      return next;
    });
  };

  // ─── Services ─────────────────────────────────────────────────────────────
  const addCMSService = (data: Omit<CMSService, 'id' | 'createdAt' | 'updatedAt'>) => {
    const item: CMSService = { ...data, id: generateId('cms-srv'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    const next = [...cmsServices, item];
    update(setCmsServices, 'rr_cms_services', next);
  };
  const updateCMSService = (id: string, data: Partial<CMSService>) => {
    const next = cmsServices.map(s => s.id === id ? { ...s, ...data, updatedAt: new Date().toISOString() } : s);
    update(setCmsServices, 'rr_cms_services', next);
  };
  const deleteCMSService = (id: string) => {
    const next = cmsServices.filter(s => s.id !== id);
    update(setCmsServices, 'rr_cms_services', next);
  };

  // ─── Gallery ──────────────────────────────────────────────────────────────
  const addGalleryItem = (data: Omit<CMSGalleryItem, 'id' | 'createdAt'>) => {
    const item: CMSGalleryItem = { ...data, id: generateId('gal'), createdAt: new Date().toISOString() };
    const next = [...gallery, item];
    update(setGallery, 'rr_cms_gallery', next);
  };
  const updateGalleryItem = (id: string, data: Partial<CMSGalleryItem>) => {
    const next = gallery.map(g => g.id === id ? { ...g, ...data, updatedAt: new Date().toISOString() } : g);
    update(setGallery, 'rr_cms_gallery', next);
  };
  const deleteGalleryItem = (id: string) => {
    const next = gallery.filter(g => g.id !== id);
    update(setGallery, 'rr_cms_gallery', next);
  };

  // ─── Testimonials ─────────────────────────────────────────────────────────
  const addTestimonial = (data: Omit<CMSTestimonial, 'id' | 'createdAt'>) => {
    const item: CMSTestimonial = { ...data, id: generateId('test'), createdAt: new Date().toISOString() };
    const next = [...testimonials, item];
    update(setTestimonials, 'rr_cms_testimonials', next);
  };
  const updateTestimonial = (id: string, data: Partial<CMSTestimonial>) => {
    const next = testimonials.map(t => t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t);
    update(setTestimonials, 'rr_cms_testimonials', next);
  };
  const deleteTestimonial = (id: string) => {
    const next = testimonials.filter(t => t.id !== id);
    update(setTestimonials, 'rr_cms_testimonials', next);
  };

  // ─── Blogs ────────────────────────────────────────────────────────────────
  const addBlog = (data: Omit<CMSBlog, 'id' | 'createdAt' | 'updatedAt'>) => {
    const item: CMSBlog = { ...data, id: generateId('blog'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    const next = [...blogs, item];
    update(setBlogs, 'rr_cms_blogs', next);
  };
  const updateBlog = (id: string, data: Partial<CMSBlog>) => {
    const next = blogs.map(b => b.id === id ? { ...b, ...data, updatedAt: new Date().toISOString() } : b);
    update(setBlogs, 'rr_cms_blogs', next);
  };
  const deleteBlog = (id: string) => {
    const next = blogs.filter(b => b.id !== id);
    update(setBlogs, 'rr_cms_blogs', next);
  };

  // ─── FAQs ─────────────────────────────────────────────────────────────────
  const addFAQ = (data: Omit<CMSFAQ, 'id'>) => {
    const item: CMSFAQ = { ...data, id: generateId('faq'), updatedAt: new Date().toISOString() };
    const next = [...faqs, item];
    update(setFaqs, 'rr_cms_faqs', next);
  };
  const updateFAQ = (id: string, data: Partial<CMSFAQ>) => {
    const next = faqs.map(f => f.id === id ? { ...f, ...data, updatedAt: new Date().toISOString() } : f);
    update(setFaqs, 'rr_cms_faqs', next);
  };
  const deleteFAQ = (id: string) => {
    const next = faqs.filter(f => f.id !== id);
    update(setFaqs, 'rr_cms_faqs', next);
  };

  // ─── Staff ────────────────────────────────────────────────────────────────
  const addStaff = (data: Omit<CMSStaffProfile, 'id'>) => {
    const item: CMSStaffProfile = { ...data, id: generateId('staff'), updatedAt: new Date().toISOString() };
    const next = [...staffProfiles, item];
    update(setStaffProfiles, 'rr_cms_staff', next);
  };
  const updateStaff = (id: string, data: Partial<CMSStaffProfile>) => {
    const next = staffProfiles.map(s => s.id === id ? { ...s, ...data, updatedAt: new Date().toISOString() } : s);
    update(setStaffProfiles, 'rr_cms_staff', next);
  };
  const deleteStaff = (id: string) => {
    const next = staffProfiles.filter(s => s.id !== id);
    update(setStaffProfiles, 'rr_cms_staff', next);
  };

  // ─── Packages ─────────────────────────────────────────────────────────────
  const addPackage = (data: Omit<CMSPackage, 'id'>) => {
    const item: CMSPackage = { ...data, id: generateId('pkg'), updatedAt: new Date().toISOString() };
    const next = [...packages, item];
    update(setPackages, 'rr_cms_packages', next);
  };
  const updatePackage = (id: string, data: Partial<CMSPackage>) => {
    const next = packages.map(p => p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p);
    update(setPackages, 'rr_cms_packages', next);
  };
  const deletePackage = (id: string) => {
    const next = packages.filter(p => p.id !== id);
    update(setPackages, 'rr_cms_packages', next);
  };

  // ─── Offers ───────────────────────────────────────────────────────────────
  const addOffer = (data: Omit<CMSOffer, 'id' | 'createdAt'>) => {
    const item: CMSOffer = { ...data, id: generateId('offer'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    const next = [...offers, item];
    update(setOffers, 'rr_cms_offers', next);
  };
  const updateOffer = (id: string, data: Partial<CMSOffer>) => {
    const next = offers.map(o => o.id === id ? { ...o, ...data, updatedAt: new Date().toISOString() } : o);
    update(setOffers, 'rr_cms_offers', next);
  };
  const deleteOffer = (id: string) => {
    const next = offers.filter(o => o.id !== id);
    update(setOffers, 'rr_cms_offers', next);
  };

  // ─── Media ────────────────────────────────────────────────────────────────
  const addMedia = (data: Omit<CMSMediaItem, 'id'>) => {
    const item: CMSMediaItem = { ...data, id: generateId('media') };
    const next = [...media, item];
    update(setMedia, 'rr_cms_media', next);
  };
  const deleteMedia = (id: string) => {
    const next = media.filter(m => m.id !== id);
    update(setMedia, 'rr_cms_media', next);
  };

  // ─── Freelancer Applications ───────────────────────────────────────────────
  const submitFreelancerApplication = (data: Omit<FreelancerApplication, 'id' | 'applicationNumber' | 'createdAt' | 'updatedAt' | 'status' | 'adminNotes' | 'commissionRate'>): FreelancerApplication => {
    const appNum = `FLA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const app: FreelancerApplication = {
      ...data,
      id: generateId('fla'),
      applicationNumber: appNum,
      status: 'SUBMITTED',
      adminNotes: '',
      commissionRate: 20,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const next = [...freelancerApplications, app];
    update(setFreelancerApplications, 'rr_freelancer_apps', next);
    return app;
  };

  const updateApplicationStatus = (id: string, status: FreelancerApplication['status'], note?: string, reason?: string) => {
    const next = freelancerApplications.map(a => {
      if (a.id !== id) return a;
      const updated = { ...a, status, updatedAt: new Date().toISOString() };
      if (note) updated.adminNotes = note;
      if (reason) updated.rejectionReason = reason;

      // On approval, create a FreelancerProfile if not exists
      if (status === 'APPROVED' || status === 'ACTIVE') {
        const existingProfile = freelancerProfiles.find(p => p.applicationId === id);
        if (!existingProfile) {
          const profile: FreelancerProfile = {
            id: generateId('fprof'),
            applicationId: id,
            userId: a.userId,
            name: a.fullName,
            bio: a.bio,
            profilePhoto: a.profilePhoto,
            category: a.category,
            skills: a.skills,
            experience: a.experience,
            rating: 0,
            totalReviews: 0,
            portfolioImages: a.portfolioImages,
            city: a.city,
            serviceLocations: a.serviceLocations,
            homeService: a.homeService,
            salonService: a.salonService,
            priceRange: a.expectedPricing,
            isActive: status === 'ACTIVE',
            commissionRate: a.commissionRate,
            totalEarnings: 0,
            pendingPayout: 0,
            createdAt: new Date().toISOString(),
          };
          const nextProfiles = [...freelancerProfiles, profile];
          update(setFreelancerProfiles, 'rr_freelancer_profiles', nextProfiles);
        } else if (status === 'ACTIVE') {
          const nextProfiles = freelancerProfiles.map(p => p.applicationId === id ? { ...p, isActive: true, updatedAt: new Date().toISOString() } : p);
          update(setFreelancerProfiles, 'rr_freelancer_profiles', nextProfiles);
        }
      } else if (status === 'SUSPENDED') {
        const nextProfiles = freelancerProfiles.map(p => p.applicationId === id ? { ...p, isActive: false, updatedAt: new Date().toISOString() } : p);
        update(setFreelancerProfiles, 'rr_freelancer_profiles', nextProfiles);
      }
      return updated;
    });
    update(setFreelancerApplications, 'rr_freelancer_apps', next);
  };

  const setCommissionRate = (id: string, rate: number) => {
    const next = freelancerApplications.map(a => a.id === id ? { ...a, commissionRate: rate, updatedAt: new Date().toISOString() } : a);
    update(setFreelancerApplications, 'rr_freelancer_apps', next);
    const nextProfiles = freelancerProfiles.map(p => p.applicationId === id ? { ...p, commissionRate: rate, updatedAt: new Date().toISOString() } : p);
    update(setFreelancerProfiles, 'rr_freelancer_profiles', nextProfiles);
  };

  // ─── Freelancer Profiles ──────────────────────────────────────────────────
  const updateFreelancerProfile = (id: string, data: Partial<FreelancerProfile>) => {
    const next = freelancerProfiles.map(p => p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p);
    update(setFreelancerProfiles, 'rr_freelancer_profiles', next);
  };

  // ─── Availability ─────────────────────────────────────────────────────────
  const setAvailability = (data: Omit<FreelancerAvailability, 'id'>) => {
    const existing = availabilities.findIndex(a => a.freelancerId === data.freelancerId && a.date === data.date);
    let next: FreelancerAvailability[];
    if (existing >= 0) {
      next = availabilities.map((a, i) => i === existing ? { ...a, ...data, updatedAt: new Date().toISOString() } : a);
    } else {
      next = [...availabilities, { ...data, id: generateId('avail'), updatedAt: new Date().toISOString() }];
    }
    update(setAvailabilities, 'rr_freelancer_avail', next);
  };

  // ─── Payouts ──────────────────────────────────────────────────────────────
  const requestPayout = (freelancerId: string, amount: number, bankDetails: string) => {
    const payout: FreelancerPayout = {
      id: generateId('payout'),
      payoutNumber: `PAY-${Date.now().toString(36).toUpperCase()}`,
      freelancerId,
      amount,
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
      bankDetails,
    };
    const next = [...payouts, payout];
    update(setPayouts, 'rr_freelancer_payouts', next);
  };

  const updatePayoutStatus = (id: string, status: FreelancerPayout['status']) => {
    const next = payouts.map(p => p.id === id ? { ...p, status, processedAt: new Date().toISOString() } : p);
    update(setPayouts, 'rr_freelancer_payouts', next);
  };

  return (
    <CMSContext.Provider value={{
      site, updateSite,
      heroes, addHero, updateHero, deleteHero,
      cmsServices, addCMSService, updateCMSService, deleteCMSService,
      gallery, addGalleryItem, updateGalleryItem, deleteGalleryItem,
      testimonials, addTestimonial, updateTestimonial, deleteTestimonial,
      blogs, addBlog, updateBlog, deleteBlog,
      faqs, addFAQ, updateFAQ, deleteFAQ,
      staffProfiles, addStaff, updateStaff, deleteStaff,
      packages, addPackage, updatePackage, deletePackage,
      offers, addOffer, updateOffer, deleteOffer,
      media, addMedia, deleteMedia,
      freelancerApplications, submitFreelancerApplication, updateApplicationStatus, setCommissionRate,
      freelancerProfiles, updateFreelancerProfile,
      availabilities, setAvailability,
      payouts, requestPayout, updatePayoutStatus,
      syncStatus, lastSyncedAt,
      saveToDB,
    }}>
      {children}
    </CMSContext.Provider>
  );
}

export function useCMS() {
  const ctx = useContext(CMSContext);
  if (!ctx) throw new Error('useCMS must be used within CMSProvider');
  return ctx;
}
