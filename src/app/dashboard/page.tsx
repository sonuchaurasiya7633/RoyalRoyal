'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useCMS } from '@/context/CMSContext';
import { formatCurrencyINR } from '@/lib/utils';
import LiveBookingTracker from '@/components/LiveBookingTracker';
import {
  Calendar, DollarSign, Users, Store, MessageSquare, Briefcase,
  Globe, Star, TrendingUp, ArrowRight, CheckCircle2, Clock,
  UserCheck, Image, FileText, Package, ChevronRight, Zap
} from 'lucide-react';

export default function DashboardPage() {
  const { currentUser, appointments, complaints, salons, users } = useApp();
  const { cmsServices, freelancerApplications, freelancerProfiles, testimonials, blogs } = useCMS();
  const role = currentUser?.role || 'CUSTOMER';
  const isSuperAdmin = role === 'SUPER_ADMIN';
  const isShopAdmin = role === 'SHOP_ADMIN';

  const totalRevenue = appointments
    .filter(a => a.paymentStatus === 'PAID')
    .reduce((sum, a) => sum + a.totalAmount, 0);

  const pendingAppts = appointments.filter(a => a.status === 'PENDING').length;
  const completedAppts = appointments.filter(a => a.status === 'COMPLETED').length;
  const pendingFreelancers = freelancerApplications.filter(a => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW').length;
  const activeFreelancers = freelancerProfiles.filter(p => p.isActive).length;

  const stats = isSuperAdmin ? [
    { label: 'Total Revenue', value: formatCurrencyINR(totalRevenue), icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-400/10', trend: '+18%' },
    { label: 'All Appointments', value: appointments.length, icon: Calendar, color: 'text-blue-400', bg: 'bg-blue-400/10', trend: '+12%' },
    { label: 'Network Salons', value: salons.length, icon: Store, color: 'text-purple-400', bg: 'bg-purple-400/10', trend: `${salons.filter(s => s.isApproved).length} active` },
    { label: 'Total Users', value: users.length, icon: Users, color: 'text-cyan-400', bg: 'bg-cyan-400/10', trend: '+5 this week' },
    { label: 'Freelancers', value: activeFreelancers, icon: Briefcase, color: 'text-amber-400', bg: 'bg-amber-400/10', trend: `${pendingFreelancers} pending` },
    { label: 'Open Complaints', value: complaints.filter(c => c.status !== 'RESOLVED').length, icon: MessageSquare, color: 'text-rose-400', bg: 'bg-rose-400/10', trend: 'review needed' },
  ] : isShopAdmin ? [
    { label: 'Today\'s Bookings', value: appointments.length, icon: Calendar, color: 'text-blue-400', bg: 'bg-blue-400/10', trend: `${pendingAppts} pending` },
    { label: 'Revenue', value: formatCurrencyINR(totalRevenue), icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-400/10', trend: '+15%' },
    { label: 'Completed', value: completedAppts, icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-400/10', trend: 'this month' },
    { label: 'Open Complaints', value: complaints.filter(c => c.status !== 'RESOLVED').length, icon: MessageSquare, color: 'text-rose-400', bg: 'bg-rose-400/10', trend: 'pending review' },
  ] : [
    { label: 'My Appointments', value: appointments.filter(a => a.userId === currentUser?.id).length, icon: Calendar, color: 'text-blue-400', bg: 'bg-blue-400/10', trend: `${appointments.filter(a => a.userId === currentUser?.id && a.status === 'PENDING').length} upcoming` },
    { label: 'Completed', value: appointments.filter(a => a.userId === currentUser?.id && a.status === 'COMPLETED').length, icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-400/10', trend: 'sessions' },
    { label: 'My Complaints', value: complaints.filter(c => c.userId === currentUser?.id).length, icon: MessageSquare, color: 'text-amber-400', bg: 'bg-amber-400/10', trend: 'submitted' },
    { label: 'Freelancer Status', value: freelancerApplications.find(a => a.userId === currentUser?.id)?.status || 'Not Applied', icon: Briefcase, color: 'text-cyan-400', bg: 'bg-cyan-400/10', trend: 'application' },
  ];

  const quickLinks = isSuperAdmin ? [
    { label: 'CMS Dashboard', desc: 'Edit website content', href: '/dashboard/cms', icon: Globe, color: 'text-blue-400' },
    { label: 'Freelancer Apps', desc: `${pendingFreelancers} pending review`, href: '/dashboard/freelancers', icon: UserCheck, color: 'text-amber-400' },
    { label: 'Network Salons', desc: `${salons.filter(s => !s.isApproved).length} awaiting approval`, href: '/super-admin/salons', icon: Store, color: 'text-purple-400' },
    { label: 'Finance & GMV', desc: 'Revenue analytics', href: '/super-admin/finance', icon: TrendingUp, color: 'text-emerald-400' },
  ] : isShopAdmin ? [
    { label: 'Manage Bookings', desc: `${pendingAppts} need action`, href: '/shop-admin/appointments', icon: Calendar, color: 'text-blue-400' },
    { label: 'Services', desc: 'Manage pricing', href: '/shop-admin/services', icon: Package, color: 'text-purple-400' },
    { label: 'Complaints', desc: `${complaints.filter(c => c.status !== 'RESOLVED').length} open`, href: '/shop-admin/complaints', icon: MessageSquare, color: 'text-rose-400' },
    { label: 'Salon Profile', desc: 'Update info & hours', href: '/shop-admin/settings', icon: Store, color: 'text-emerald-400' },
  ] : [
    { label: 'Book Appointment', desc: 'Find a salon near you', href: '/salons', icon: Calendar, color: 'text-blue-400' },
    { label: 'My Appointments', desc: 'View & manage bookings', href: '/appointments', icon: Clock, color: 'text-purple-400' },
    { label: 'Join as Freelancer', desc: 'Start your journey', href: '/dashboard/freelancer/apply', icon: Briefcase, color: 'text-amber-400' },
    { label: 'Support', desc: 'File a complaint', href: '/complaints', icon: MessageSquare, color: 'text-rose-400' },
  ];

  const recentAppts = appointments.slice(0, 5);
  const userUpcomingApt = appointments.find(
    a => (currentUser ? a.userId === currentUser.id : true) && (a.status === 'CONFIRMED' || a.status === 'PENDING')
  );

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-serif font-bold text-white light:text-slate-900">
            Welcome back, <span className="text-[#00D2FF]">{currentUser?.name?.split(' ')[0] || 'Guest'}</span> 👋
          </h2>
          <p className="text-sm text-gray-400 light:text-slate-500 mt-1">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {isSuperAdmin && (
          <Link href="/dashboard/cms" className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF]/15 border border-[#0066FF]/30 text-[#00D2FF] text-xs font-semibold hover:bg-[#0066FF]/25 transition-all">
            <Globe className="w-4 h-4" />
            Open CMS
          </Link>
        )}
      </div>

      {/* Live Suite Tracking Timeline (Requirement 8) */}
      {userUpcomingApt && (
        <div className="space-y-2">
          <LiveBookingTracker appointment={userUpcomingApt} />
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl p-4 hover:border-[#0066FF]/30 transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <span className="text-[10px] text-gray-500 light:text-slate-400 font-medium">{stat.trend}</span>
              </div>
              <p className="text-xl font-bold text-white light:text-slate-900">{stat.value}</p>
              <p className="text-xs text-gray-500 light:text-slate-500 mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Quick Links */}
        <div className="md:col-span-1">
          <h3 className="text-sm font-bold text-white light:text-slate-900 mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#00D2FF]" /> Quick Actions
          </h3>
          <div className="space-y-2">
            {quickLinks.map((link, i) => {
              const Icon = link.icon;
              return (
                <Link key={i} href={link.href} className="flex items-center gap-3 p-3 bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-xl hover:border-[#0066FF]/30 transition-all group">
                  <div className="w-8 h-8 rounded-lg bg-[#12181A] light:bg-slate-100 flex items-center justify-center shrink-0">
                    <Icon className={`w-4 h-4 ${link.color}`} />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs font-semibold text-white light:text-slate-900">{link.label}</p>
                    <p className="text-[10px] text-gray-500 light:text-slate-400 truncate">{link.desc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-[#00D2FF] transition-colors" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Appointments */}
        <div className="md:col-span-2">
          <h3 className="text-sm font-bold text-white light:text-slate-900 mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#00D2FF]" /> Recent Appointments
          </h3>
          <div className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl overflow-hidden">
            {recentAppts.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Calendar className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-xs">No appointments yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#1A2426] light:divide-slate-100">
                {recentAppts.map(apt => (
                  <div key={apt.id} className="flex items-center gap-3 p-3 hover:bg-[#12181A] light:hover:bg-slate-50 transition-colors">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${
                      apt.status === 'CONFIRMED' ? 'bg-blue-400' :
                      apt.status === 'COMPLETED' ? 'bg-emerald-400' :
                      apt.status === 'PENDING' ? 'bg-amber-400' : 'bg-rose-400'
                    }`} />
                    <div className="flex-1 overflow-hidden">
                      <p className="text-xs font-semibold text-white light:text-slate-900 truncate">{apt.customerName}</p>
                      <p className="text-[10px] text-gray-500 light:text-slate-400 truncate">{apt.salonName} · {apt.date} · {apt.timeSlot}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-white light:text-slate-900">{formatCurrencyINR(apt.totalAmount)}</p>
                      <span className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full ${
                        apt.status === 'CONFIRMED' ? 'bg-blue-400/15 text-blue-400' :
                        apt.status === 'COMPLETED' ? 'bg-emerald-400/15 text-emerald-400' :
                        apt.status === 'PENDING' ? 'bg-amber-400/15 text-amber-400' : 'bg-rose-400/15 text-rose-400'
                      }`}>{apt.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CMS Quick Status (Super Admin only) */}
      {isSuperAdmin && (
        <div>
          <h3 className="text-sm font-bold text-white light:text-slate-900 mb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#00D2FF]" /> CMS Content Status
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              { label: 'Services', count: cmsServices.filter(s => s.status === 'published').length, total: cmsServices.length, icon: Package, href: '/dashboard/cms/services' },
              { label: 'Testimonials', count: testimonials.filter(t => t.status === 'published').length, total: testimonials.length, icon: Star, href: '/dashboard/cms/testimonials' },
              { label: 'Blog Posts', count: blogs.filter(b => b.status === 'published').length, total: blogs.length, icon: FileText, href: '/dashboard/cms/blogs' },
              { label: 'Freelancer Apps', count: pendingFreelancers, total: freelancerApplications.length, icon: UserCheck, href: '/dashboard/freelancers' },
              { label: 'Active Freelancers', count: activeFreelancers, total: freelancerProfiles.length, icon: Briefcase, href: '/dashboard/freelancers/profiles' },
              { label: 'Gallery Items', count: 6, total: 6, icon: Image, href: '/dashboard/cms/gallery' },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <Link key={i} href={item.href} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-xl p-3 hover:border-[#0066FF]/30 transition-all">
                  <Icon className="w-4 h-4 text-gray-500 mb-2" />
                  <p className="text-lg font-bold text-white light:text-slate-900">{item.count}<span className="text-xs text-gray-500">/{item.total}</span></p>
                  <p className="text-[10px] text-gray-500 light:text-slate-400">{item.label}</p>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
