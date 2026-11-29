'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useCMS } from '@/context/CMSContext';
import {
  LayoutDashboard, Calendar, Scissors, Users, DollarSign, RefreshCw,
  Image as ImageIcon, Tag, Star, BookOpen, HelpCircle, MessageSquare,
  Settings, Shield, LogOut, Menu, X, ChevronLeft, ChevronRight,
  Sun, Moon, ExternalLink, Package, Boxes, CalendarRange, Radio, Search,
  Globe, Layers
} from 'lucide-react';
import NotificationBell from '@/components/NotificationBell';

export default function CMSLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { syncStatus, lastSyncedAt } = useCMS();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<any>(null);

  useEffect(() => {
    // If on login route, render bare without sidebar
    if (pathname === '/cms/login') return;

    const token = localStorage.getItem('rr_cms_token');
    const userStr = localStorage.getItem('rr_cms_user');

    if (!token && pathname !== '/cms/login') {
      router.replace('/cms/login');
      return;
    }

    if (userStr) {
      try {
        setAdminUser(JSON.parse(userStr));
      } catch (e) {}
    }
  }, [pathname, router]);

  // If on login page, render clean layout without admin sidebar
  if (pathname === '/cms/login') {
    return <div className="min-h-screen bg-[#070A0B] text-slate-100">{children}</div>;
  }

  const handleLogout = () => {
    localStorage.removeItem('rr_cms_token');
    localStorage.removeItem('rr_cms_user');
    router.push('/cms/login');
  };

  const navItems = [
    { label: 'Platform Dashboard', href: '/cms/dashboard', icon: LayoutDashboard },
    { label: 'All Pages CMS Editor', href: '/cms/pages', icon: Globe },
    { label: 'Appointment Calendar', href: '/cms/calendar', icon: CalendarRange },
    { label: 'Booking Operations', href: '/cms/bookings', icon: Calendar },
    { label: 'Staff & Freelancers', href: '/cms/staff', icon: Users },
    { label: 'Services & Pricing', href: '/cms/services', icon: Scissors },
    { label: 'Salon Packages', href: '/cms/packages', icon: Boxes },
    { label: 'Inventory & Stock', href: '/cms/inventory', icon: Package },
    { label: 'Users & Roles', href: '/cms/users', icon: Users },
    { label: 'Payments & Revenue', href: '/cms/payments', icon: DollarSign },
    { label: 'Refund Management', href: '/cms/refunds', icon: RefreshCw },
    { label: 'Coupons & Discounts', href: '/cms/coupons', icon: Tag },
    { label: 'Customer Reviews', href: '/cms/reviews', icon: Star },
    { label: 'Media & Photo Library', href: '/cms/media', icon: ImageIcon },
    { label: 'Blogs & Articles', href: '/cms/blogs', icon: BookOpen },
    { label: 'FAQs & Policies', href: '/cms/faqs', icon: HelpCircle },
    { label: 'Contact Enquiries', href: '/cms/enquiries', icon: MessageSquare },
    { label: 'SEO & Search Rankings', href: '/cms/seo', icon: Search },
    { label: 'Website & CMS Settings', href: '/cms/settings', icon: Settings },
    { label: 'Audit Security Logs', href: '/cms/audit-logs', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[#070A0B] light:bg-[#F8FAFC] text-slate-100 light:text-slate-900 flex flex-col md:flex-row transition-colors">
      
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-[#0A0E10] light:bg-white border-b border-[#1A2426] light:border-slate-200 p-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00D2FF] to-[#0066FF] flex items-center justify-center p-1">
            <Image src="/logo.png" alt="RRB" width={24} height={24} />
          </div>
          <div>
            <span className="font-serif font-bold text-sm text-white light:text-slate-900">RohitRoyal CMS</span>
            <span className="text-[10px] text-[#00D2FF] light:text-blue-600 font-semibold block leading-none">Admin Control</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Light/Dark Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-[#12181A] light:bg-slate-100 border border-[#202E33] light:border-slate-300 text-gray-300 light:text-slate-700"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#00D2FF]" /> : <Moon className="w-4 h-4 text-blue-600" />}
          </button>
          <NotificationBell role="SUPER_ADMIN" />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 light:text-slate-700"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 h-screen z-50 bg-[#090D0F] light:bg-white border-r border-[#1A2426] light:border-slate-200 flex flex-col justify-between shrink-0 transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? 'left-0 w-72 shadow-2xl' : '-left-72 md:left-0'
        } ${sidebarOpen ? 'md:w-64 lg:w-72' : 'md:w-20'}`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Header */}
          <div className="h-20 border-b border-[#162022] light:border-slate-200 flex items-center justify-between px-4 sm:px-5 shrink-0">
            <div className="flex items-center gap-3 overflow-hidden min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00D2FF] to-[#0066FF] p-0.5 shrink-0 flex items-center justify-center">
                <Image src="/logo.png" alt="RRB" width={26} height={26} className="object-contain" />
              </div>
              {sidebarOpen && (
                <div className="leading-tight min-w-0">
                  <span className="font-serif font-bold text-sm text-white light:text-slate-900 block truncate">
                    RohitRoyal CMS
                  </span>
                  <span className="text-[10px] text-[#00D2FF] light:text-blue-600 font-semibold tracking-wider uppercase block truncate">
                    Master Suite
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden md:flex p-1.5 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 light:text-slate-700 hover:text-white light:hover:text-black border border-[#202E33] light:border-slate-300 transition-colors shrink-0"
              title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 overflow-y-auto overflow-x-hidden flex-1 custom-scrollbar">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                    isActive
                      ? 'bg-[#0066FF] text-white shadow-md shadow-[#0066FF]/25'
                      : 'text-gray-400 light:text-slate-600 hover:bg-[#12181A] light:hover:bg-slate-100 hover:text-white light:hover:text-slate-900'
                  }`}
                  title={!sidebarOpen ? item.label : undefined}
                >
                  <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-gray-400 light:text-slate-500'}`} />
                  {sidebarOpen && <span className="truncate whitespace-nowrap">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer / User Profile & Logout */}
        <div className="p-4 border-t border-[#162022] light:border-slate-200 space-y-2 shrink-0 bg-[#090D0F] light:bg-white">
          {sidebarOpen && adminUser && (
            <div className="flex items-center gap-2.5 px-2 py-1">
              <div className="w-7 h-7 rounded-full bg-[#0066FF] flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                {adminUser.name?.charAt(0) || 'A'}
              </div>
              <div className="overflow-hidden min-w-0">
                <p className="text-xs font-bold text-white light:text-slate-900 truncate">{adminUser.name}</p>
                <p className="text-[10px] text-gray-400 light:text-slate-500 truncate">{adminUser.email}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#12181A] light:bg-slate-100 border border-[#202E33] light:border-slate-300 text-gray-400 light:text-slate-700 hover:text-[#00D2FF] light:hover:text-blue-600 text-[11px] font-semibold transition-colors"
              title="Open Public Site"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              {sidebarOpen && <span className="truncate">Live Site</span>}
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center p-2 rounded-xl bg-rose-500/10 text-rose-400 light:text-rose-600 hover:bg-rose-500/20 text-xs font-semibold shrink-0 transition-colors"
              title="Logout from CMS"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0 overflow-x-hidden">
        {/* Desktop Topbar */}
        <header className="hidden md:flex h-16 border-b border-[#162022] light:border-slate-200 bg-[#0A0D0E]/80 light:bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 items-center justify-between sticky top-0 z-30 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className={`w-2 h-2 rounded-full shrink-0 ${
              syncStatus === 'CONNECTED' ? 'bg-emerald-500 animate-pulse' : syncStatus === 'RECONNECTING' ? 'bg-amber-500 animate-ping' : 'bg-sky-500 animate-pulse'
            }`}></span>
            <span className={`text-xs font-semibold flex items-center gap-1.5 truncate ${
              syncStatus === 'CONNECTED' ? 'text-emerald-400 light:text-emerald-700' : syncStatus === 'RECONNECTING' ? 'text-amber-400' : 'text-sky-400'
            }`}>
              <Radio className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {syncStatus === 'CONNECTED'
                  ? 'Live Realtime & MongoDB Connected'
                  : syncStatus === 'RECONNECTING'
                  ? 'Reconnecting Realtime Sync...'
                  : 'Synchronizing Database Content...'}
              </span>
            </span>
            {lastSyncedAt && (
              <span className="text-[10px] text-gray-400 light:text-slate-500 font-mono shrink-0 hidden sm:inline">
                • {lastSyncedAt.toLocaleTimeString()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {/* Theme Toggle in CMS Desktop Header */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-[#202E33] light:border-slate-300 bg-[#12181A] light:bg-slate-100 text-gray-300 light:text-slate-700 hover:border-[#00D2FF] transition-all"
              aria-label="Toggle Dark / Light Theme"
              title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#00D2FF]" /> : <Moon className="w-4 h-4 text-blue-600" />}
            </button>

            <NotificationBell role="SUPER_ADMIN" />
            
            <div className="h-6 w-px bg-[#202E33] light:bg-slate-200"></div>

            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#0066FF] to-[#00D2FF] text-white font-bold flex items-center justify-center text-xs shrink-0">
                {adminUser?.name?.charAt(0) || 'A'}
              </div>
              <span className="text-xs font-semibold text-neutral-300 light:text-slate-800 hidden sm:inline truncate max-w-[120px]">{adminUser?.name || 'Administrator'}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-5 md:p-6 lg:p-8 min-w-0 max-w-full overflow-y-auto">
          {children}
        </main>
      </div>

    </div>
  );
}
