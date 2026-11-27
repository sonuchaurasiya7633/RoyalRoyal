'use client';

import React from 'react';
import Link from 'next/link';
import { useCMS } from '@/context/CMSContext';
import {
  Globe, Layers, Scissors, Image, Star, Package, Award, BookOpen,
  HelpCircle, Settings, ChevronRight, Eye, Edit, Users, Briefcase
} from 'lucide-react';

const modules = [
  { label: 'Site Settings', desc: 'Logo, colors, contact info, SEO', href: '/dashboard/cms/settings', icon: Settings, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  { label: 'Hero Banners', desc: 'Manage homepage hero sections', href: '/dashboard/cms/heroes', icon: Layers, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  { label: 'Services', desc: 'Manage all salon services & pricing', href: '/dashboard/cms/services', icon: Scissors, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  { label: 'Gallery', desc: 'Before/after & portfolio images', href: '/dashboard/cms/gallery', icon: Image, color: 'text-pink-400', bg: 'bg-pink-400/10' },
  { label: 'Testimonials', desc: 'Customer reviews & ratings', href: '/dashboard/cms/testimonials', icon: Star, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  { label: 'Packages & Offers', desc: 'Service bundles & promotions', href: '/dashboard/cms/packages', icon: Package, color: 'text-green-400', bg: 'bg-green-400/10' },
  { label: 'Staff Profiles', desc: 'Team members & their expertise', href: '/dashboard/cms/staff', icon: Award, color: 'text-orange-400', bg: 'bg-orange-400/10' },
  { label: 'Blog & Content', desc: 'Articles, tips & news', href: '/dashboard/cms/blogs', icon: BookOpen, color: 'text-rose-400', bg: 'bg-rose-400/10' },
  { label: 'FAQs', desc: 'Frequently asked questions', href: '/dashboard/cms/faqs', icon: HelpCircle, color: 'text-teal-400', bg: 'bg-teal-400/10' },
];

export default function CMSDashboard() {
  const { cmsServices, gallery, testimonials, blogs, faqs, staffProfiles, packages, offers, freelancerApplications } = useCMS();

  const counts: Record<string, number> = {
    'Services': cmsServices.filter(s => s.status === 'published').length,
    'Gallery': gallery.filter(g => g.status === 'published').length,
    'Testimonials': testimonials.filter(t => t.status === 'published').length,
    'Blog & Content': blogs.filter(b => b.status === 'published').length,
    'FAQs': faqs.filter(f => f.status === 'published').length,
    'Staff Profiles': staffProfiles.filter(s => s.status === 'published').length,
    'Packages & Offers': packages.filter(p => p.status === 'published').length,
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-serif font-bold text-white light:text-slate-900">Content Management System</h2>
          <p className="text-sm text-gray-400 mt-1">Manage all public website content from one place.</p>
        </div>
        <Link href="/" target="_blank" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF]/15 border border-[#0066FF]/30 text-[#00D2FF] text-xs font-semibold hover:bg-[#0066FF]/25 transition-all">
          <Eye className="w-4 h-4" />
          View Live Site
        </Link>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Published Services', value: cmsServices.filter(s => s.status === 'published').length, total: cmsServices.length },
          { label: 'Live Testimonials', value: testimonials.filter(t => t.status === 'published').length, total: testimonials.length },
          { label: 'Published Blogs', value: blogs.filter(b => b.status === 'published').length, total: blogs.length },
          { label: 'Pending Applications', value: freelancerApplications.filter(a => ['SUBMITTED','UNDER_REVIEW'].includes(a.status)).length, total: freelancerApplications.length },
        ].map((s, i) => (
          <div key={i} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-4">
            <p className="text-2xl font-bold text-white light:text-slate-900">{s.value}<span className="text-sm text-gray-500">/{s.total}</span></p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* CMS Modules Grid */}
      <div>
        <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4 flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#00D2FF]" /> All Content Modules
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            const count = counts[mod.label];
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-5 hover:border-[#0066FF]/40 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl ${mod.bg} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${mod.color}`} />
                  </div>
                  {count !== undefined && (
                    <span className="text-xs font-bold text-gray-500 bg-[#12181A] light:bg-slate-100 px-2 py-0.5 rounded-lg">
                      {count} live
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-bold text-white light:text-slate-900 mb-1">{mod.label}</h4>
                <p className="text-xs text-gray-500 light:text-slate-400 mb-4">{mod.desc}</p>
                <div className="flex items-center gap-1 text-[#00D2FF] text-xs font-semibold group-hover:gap-2 transition-all">
                  <Edit className="w-3 h-3" />
                  <span>Manage</span>
                  <ChevronRight className="w-3 h-3" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Freelancer Module */}
      <div>
        <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-amber-400" /> Freelancer Management
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: 'Applications', desc: 'Review and approve freelancer applications', href: '/dashboard/freelancers', icon: Users, badge: freelancerApplications.filter(a => a.status === 'SUBMITTED').length },
            { label: 'Active Profiles', desc: 'Manage live freelancer marketplace listings', href: '/dashboard/freelancers/profiles', icon: Briefcase, badge: 0 },
            { label: 'Payout Requests', desc: 'Process freelancer commission payouts', href: '/dashboard/freelancers/payouts', icon: Award, badge: 0 },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <Link key={i} href={item.href} className="flex items-center gap-4 p-4 bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl hover:border-amber-400/30 transition-all group">
                <div className="w-10 h-10 rounded-xl bg-amber-400/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-amber-400" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-white light:text-slate-900">{item.label}</p>
                    {item.badge > 0 && <span className="bg-amber-400 text-black text-[9px] font-bold px-1.5 py-0.5 rounded-full">{item.badge} new</span>}
                  </div>
                  <p className="text-xs text-gray-500 light:text-slate-400">{item.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-amber-400 transition-colors" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
