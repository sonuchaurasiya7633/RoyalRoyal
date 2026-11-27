'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import NotificationBell from '@/components/NotificationBell';
import {
  LayoutDashboard, Calendar, Scissors, MessageSquare, Store, Users,
  Shield, FileText, Image as ImageIcon, Star, Package, Tag, Gift,
  Globe, Settings, ChevronLeft, ChevronRight, LogOut, Sun, Moon,
  Briefcase, UserCheck, DollarSign, BarChart2, Menu, X, ChevronDown,
  BookOpen, Bell, HelpCircle, Layers, Zap, CreditCard, Award
} from 'lucide-react';

interface NavGroup {
  group: string;
  items: { label: string; href: string; icon: React.ElementType; badge?: number; roles?: string[] }[];
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logoutCustomer, logoutAdmin, appointments, complaints } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(['Overview', 'CMS', 'Freelancers']);

  const role = currentUser?.role || 'CUSTOMER';
  const isSuperAdmin = role === 'SUPER_ADMIN';
  const isShopAdmin = role === 'SHOP_ADMIN';
  const isCustomer = role === 'CUSTOMER';

  const pendingAppts = appointments.filter(a => a.status === 'PENDING').length;
  const openComplaints = complaints.filter(c => c.status !== 'RESOLVED').length;

  const navGroups: NavGroup[] = [
    {
      group: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
        { label: 'Profile Settings', href: '/dashboard/profile', icon: Settings },
      ],
    },
    ...(isCustomer ? [{
      group: 'My Account',
      items: [
        { label: 'My Bookings', href: '/dashboard/bookings', icon: Calendar, badge: pendingAppts },
        { label: 'Payment Receipts', href: '/dashboard/payments', icon: CreditCard },
        { label: 'Service Reviews', href: '/dashboard/reviews', icon: Star },
        { label: 'My Complaints', href: '/complaints', icon: MessageSquare },
        { label: 'Concierge Support', href: '/dashboard/support', icon: HelpCircle },
        { label: 'Freelancer Application', href: '/dashboard/freelancer/apply', icon: Briefcase },
      ],
    }] : []),
    ...(isShopAdmin || isSuperAdmin ? [{
      group: 'Salon Operations',
      items: [
        { label: 'Appointments', href: isSuperAdmin ? '/super-admin' : '/shop-admin', icon: LayoutDashboard, badge: pendingAppts },
        { label: 'Manage Bookings', href: isSuperAdmin ? '/super-admin' : '/shop-admin/appointments', icon: Calendar },
        { label: 'Services & Pricing', href: '/shop-admin/services', icon: Scissors },
        { label: 'Complaints', href: isSuperAdmin ? '/super-admin/complaints' : '/shop-admin/complaints', icon: MessageSquare, badge: openComplaints },
        { label: 'Salon Settings', href: '/shop-admin/settings', icon: Store },
      ],
    }] : []),
    ...(isSuperAdmin ? [{
      group: 'Network',
      items: [
        { label: 'All Salons', href: '/super-admin/salons', icon: Store },
        { label: 'All Users', href: '/super-admin/users', icon: Users },
        { label: 'Finance & GMV', href: '/super-admin/finance', icon: DollarSign },
      ],
    }] : []),
    ...(isSuperAdmin ? [{
      group: 'CMS',
      items: [
        { label: 'CMS Dashboard', href: '/dashboard/cms', icon: Globe },
        { label: 'Hero Banners', href: '/dashboard/cms/heroes', icon: Layers },
        { label: 'Services', href: '/dashboard/cms/services', icon: Scissors },
        { label: 'Gallery', href: '/dashboard/cms/gallery', icon: ImageIcon },
        { label: 'Testimonials', href: '/dashboard/cms/testimonials', icon: Star },
        { label: 'Packages & Offers', href: '/dashboard/cms/packages', icon: Package },
        { label: 'Staff Profiles', href: '/dashboard/cms/staff', icon: Award },
        { label: 'Blog & Content', href: '/dashboard/cms/blogs', icon: BookOpen },
        { label: 'FAQs', href: '/dashboard/cms/faqs', icon: HelpCircle },
        { label: 'Site Settings', href: '/dashboard/cms/settings', icon: Settings },
      ],
    }] : []),
    ...(isSuperAdmin ? [{
      group: 'Freelancers',
      items: [
        { label: 'Applications', href: '/dashboard/freelancers', icon: UserCheck },
        { label: 'Active Freelancers', href: '/dashboard/freelancers/profiles', icon: Briefcase },
        { label: 'Payouts', href: '/dashboard/freelancers/payouts', icon: CreditCard },
      ],
    }] : []),
  ];

  const handleLogout = () => {
    if (isSuperAdmin) {
      logoutAdmin('SUPER_ADMIN');
      router.push('/super-admin/login');
    } else if (isShopAdmin) {
      logoutAdmin('SHOP_ADMIN');
      router.push('/shop-admin/login');
    } else {
      logoutCustomer();
      router.push('/login');
    }
  };

  const toggleGroup = (group: string) => {
    setExpandedGroups(prev =>
      prev.includes(group) ? prev.filter(g => g !== group) : [...prev, group]
    );
  };

  const roleColor = isSuperAdmin ? 'from-[#00D2FF] to-[#0066FF]' : isShopAdmin ? 'from-emerald-400 to-teal-600' : 'from-[#C2185B] to-[#E91E63]';
  const roleLabel = isSuperAdmin ? 'Super Admin' : isShopAdmin ? 'Shop Admin' : 'Customer';

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside className={`${mobile ? 'w-72' : sidebarOpen ? 'w-64' : 'w-20'} flex-shrink-0 h-screen bg-[#0A0D0E] light:bg-white border-r border-[#1A2426] light:border-slate-200 flex flex-col transition-all duration-300 overflow-hidden`}>
      {/* Header */}
      <div className="h-20 border-b border-[#1A2426] light:border-slate-200 flex items-center justify-between px-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${roleColor} flex items-center justify-center shrink-0 shadow-lg`}>
            <Image src="/logo.png" alt="RRB" width={22} height={22} className="rounded" />
          </div>
          {(sidebarOpen || mobile) && (
            <div className="leading-tight overflow-hidden">
              <span className="font-serif font-bold text-sm text-white light:text-slate-900 block truncate">RohitRoyal</span>
              <span className="text-[10px] text-[#00D2FF] light:text-blue-600 font-semibold tracking-wider uppercase">{roleLabel} Panel</span>
            </div>
          )}
        </div>
        {!mobile && (
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hidden md:flex p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white border border-[#202E33]">
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navGroups.map(({ group, items }) => (
          <div key={group}>
            {(sidebarOpen || mobile) && (
              <button
                onClick={() => toggleGroup(group)}
                className="w-full flex items-center justify-between px-3 py-1 mb-1"
              >
                <span className="text-[10px] font-bold text-gray-500 light:text-slate-400 tracking-widest uppercase">{group}</span>
                <ChevronDown className={`w-3 h-3 text-gray-500 transition-transform ${expandedGroups.includes(group) ? 'rotate-180' : ''}`} />
              </button>
            )}
            {(expandedGroups.includes(group) || !(sidebarOpen || mobile)) && items.map(item => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-all group relative ${
                    isActive
                      ? 'bg-[#0066FF]/15 border border-[#0066FF]/30 text-[#00D2FF]'
                      : 'text-gray-400 light:text-slate-600 hover:bg-[#12181A] light:hover:bg-slate-100 hover:text-white light:hover:text-slate-900'
                  }`}
                  title={!(sidebarOpen || mobile) ? item.label : undefined}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#00D2FF]' : ''}`} />
                  {(sidebarOpen || mobile) && (
                    <>
                      <span className="text-xs font-medium truncate">{item.label}</span>
                      {item.badge ? (
                        <span className="ml-auto bg-[#C2185B] text-white text-[9px] font-bold rounded-full px-1.5 py-0.5 min-w-[18px] text-center">{item.badge}</span>
                      ) : null}
                    </>
                  )}
                  {!(sidebarOpen || mobile) && item.badge ? (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-[#C2185B] rounded-full" />
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-[#1A2426] light:border-slate-200 p-3">
        {(sidebarOpen || mobile) && (
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl mb-2 bg-[#12181A] light:bg-slate-50">
            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${roleColor} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
              {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white light:text-slate-900 truncate">{currentUser?.name || 'Guest'}</p>
              <p className="text-[10px] text-gray-500 light:text-slate-400 truncate">{currentUser?.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-red-900/20 hover:text-red-400 transition-all"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(sidebarOpen || mobile) && <span className="text-xs font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  );

  // Page title from pathname
  const pageTitle = (() => {
    if (pathname === '/dashboard') return 'Dashboard Overview';
    if (pathname.startsWith('/dashboard/cms/heroes')) return 'Hero Banners';
    if (pathname.startsWith('/dashboard/cms/services')) return 'Services Manager';
    if (pathname.startsWith('/dashboard/cms/gallery')) return 'Gallery Manager';
    if (pathname.startsWith('/dashboard/cms/testimonials')) return 'Testimonials';
    if (pathname.startsWith('/dashboard/cms/packages')) return 'Packages & Offers';
    if (pathname.startsWith('/dashboard/cms/staff')) return 'Staff Profiles';
    if (pathname.startsWith('/dashboard/cms/blogs')) return 'Blog & Content';
    if (pathname.startsWith('/dashboard/cms/faqs')) return 'FAQs Manager';
    if (pathname.startsWith('/dashboard/cms/settings')) return 'Site Settings';
    if (pathname.startsWith('/dashboard/cms')) return 'Content Management';
    if (pathname.startsWith('/dashboard/freelancers/profiles')) return 'Active Freelancers';
    if (pathname.startsWith('/dashboard/freelancers/payouts')) return 'Payout Management';
    if (pathname.startsWith('/dashboard/freelancers')) return 'Freelancer Applications';
    if (pathname.startsWith('/dashboard/freelancer/apply')) return 'Join as Freelancer';
    if (pathname.startsWith('/dashboard/notifications')) return 'Notifications';
    if (pathname.startsWith('/dashboard/profile')) return 'Profile Settings';
    return 'Dashboard';
  })();

  return (
    <div className="min-h-screen bg-[#070A0B] light:bg-slate-50 text-slate-100 light:text-slate-900 flex flex-col md:flex-row">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/70 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 md:hidden transform transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar mobile />
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#0A0D0E]/95 light:bg-white/95 backdrop-blur border-b border-[#1A2426] light:border-slate-200 h-16 flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileOpen(true)} className="md:hidden p-2 rounded-lg bg-[#12181A] border border-[#202E33] text-gray-400">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-bold text-white light:text-slate-900 text-sm md:text-base">{pageTitle}</h1>
              <p className="text-[10px] text-gray-500 hidden md:block">{pathname}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell role={role as any} />
            <button onClick={toggleTheme} className="p-2 rounded-lg bg-[#12181A] light:bg-slate-100 border border-[#202E33] light:border-slate-300 text-gray-400">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#00D2FF]" /> : <Moon className="w-4 h-4 text-blue-600" />}
            </button>
            <Link href="/" className="p-2 rounded-lg bg-[#12181A] light:bg-slate-100 border border-[#202E33] light:border-slate-300 text-gray-400 text-xs font-medium px-3 hidden md:flex items-center gap-1.5">
              <Globe className="w-3 h-3" />
              <span>View Site</span>
            </Link>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
