'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Store, LayoutDashboard, CalendarCheck, Scissors, MessageSquare,
  Clock, DollarSign, Settings, Bell, ChevronLeft, ChevronRight,
  LogOut, Shield, User, Menu, X, Sparkles, AlertCircle, Sun, Moon
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import NotificationBell from '@/components/NotificationBell';

interface ShopAdminLayoutProps {
  children: React.ReactNode;
}

export default function ShopAdminLayout({ children }: ShopAdminLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { salons, appointments, complaints, logoutAdmin } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // If on login page, render clean layout without sidebar
  if (pathname === '/shop-admin/login') {
    return <div className="min-h-screen bg-[#070A0B] light:bg-slate-100 text-slate-100 light:text-slate-900">{children}</div>;
  }

  // Shop Admin's Salon
  const mySalon = salons[0];
  const pendingAppointments = appointments.filter(a => a.salonId === mySalon?.id && a.status === 'PENDING').length;
  const openComplaints = complaints.filter(c => c.salonId === mySalon?.id && c.status !== 'RESOLVED').length;

  const navItems = [
    { label: 'Overview', href: '/shop-admin', icon: LayoutDashboard },
    { label: 'Appointments', href: '/shop-admin/appointments', icon: CalendarCheck, badge: pendingAppointments },
    { label: 'Services & Pricing', href: '/shop-admin/services', icon: Scissors },
    { label: 'Customer Grievances', href: '/shop-admin/complaints', icon: MessageSquare, badge: openComplaints, badgeColor: 'bg-rose-500' },
    { label: 'Salon Profile & Map', href: '/shop-admin/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logoutAdmin('SHOP_ADMIN');
    router.push('/shop-admin/login');
  };

  return (
    <div className="min-h-screen bg-[#070A0B] light:bg-slate-50 text-slate-100 light:text-slate-900 flex flex-col md:flex-row transition-colors">
      
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-[#0D1214] light:bg-white border-b border-[#1E292D] light:border-slate-200 p-4 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">
            <Store className="w-4 h-4" />
          </div>
          <div>
            <span className="font-serif font-bold text-sm text-white light:text-slate-900 block leading-tight">RohitRoyal</span>
            <span className="text-[10px] text-emerald-400 light:text-emerald-600 font-semibold tracking-wider uppercase">Shop Admin</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <NotificationBell role="SHOP_ADMIN" />
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-[#162024] light:bg-slate-100 border border-[#202E33] light:border-slate-300 text-gray-300 light:text-slate-700 hover:border-emerald-500 transition-colors"
            title="Toggle Dark / Light Mode"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#00D2FF]" /> : <Moon className="w-4 h-4 text-emerald-600" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-[#162024] light:bg-slate-100 border border-[#202E33] light:border-slate-300 text-gray-300 light:text-slate-700"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Sidebar (Desktop & Collapsible) */}
      <aside
        className={`fixed md:sticky top-0 h-screen z-50 bg-[#0B0F10] light:bg-white border-r border-[#1C262A] light:border-slate-200 flex flex-col justify-between transition-all duration-300 ${
          mobileMenuOpen ? 'left-0 w-64' : '-left-64 md:left-0'
        } ${sidebarOpen ? 'md:w-64' : 'md:w-20'}`}
      >
        <div>
          {/* Header */}
          <div className="h-20 border-b border-[#1C262A] light:border-slate-200 flex items-center justify-between px-5">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-800 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-950/60">
                <Store className="w-5 h-5 text-white" />
              </div>
              {(sidebarOpen || mobileMenuOpen) && (
                <div className="leading-tight">
                  <span className="font-serif font-bold text-base text-white light:text-slate-900 tracking-wide block">RohitRoyal</span>
                  <span className="text-[10px] text-emerald-400 light:text-emerald-600 font-semibold tracking-wider uppercase">Branch Console</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <NotificationBell role="SHOP_ADMIN" />
              <button
                onClick={toggleTheme}
                className="p-1.5 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 light:text-slate-600 hover:text-white light:hover:text-black border border-[#202E33] light:border-slate-300"
                title="Toggle Dark / Light Mode"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-[#00D2FF]" /> : <Moon className="w-4 h-4 text-emerald-600" />}
              </button>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hidden md:flex p-1.5 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 light:text-slate-600 hover:text-white light:hover:text-black border border-[#202E33] light:border-slate-300"
                title="Toggle Sidebar"
              >
                {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Current Branch Pill */}
          {(sidebarOpen || mobileMenuOpen) && (
            <div className="p-4 mx-3 my-3 rounded-xl bg-[#12181A] light:bg-slate-100 border border-[#1E292D] light:border-slate-200 space-y-1">
              <span className="text-[10px] text-gray-400 light:text-slate-500 uppercase tracking-widest font-bold block">Assigned Salon</span>
              <p className="text-xs font-semibold text-white light:text-slate-900 truncate">{mySalon?.name}</p>
              <div className="flex items-center gap-1.5 pt-1 text-[11px] text-emerald-400 light:text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 light:bg-emerald-600 animate-pulse"></span>
                <span>Active Branch</span>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="p-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all relative ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-950/90 to-[#121B1A] light:from-emerald-100/80 light:to-emerald-50 border border-emerald-500/50 light:border-emerald-500/60 text-emerald-300 light:text-emerald-800 shadow-md shadow-emerald-950/40'
                      : 'text-gray-400 light:text-slate-600 hover:text-white light:hover:text-black hover:bg-[#12181A] light:hover:bg-slate-100 border border-transparent'
                  }`}
                  title={item.label}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400 light:text-emerald-700' : 'text-gray-400 light:text-slate-500'}`} />
                  {(sidebarOpen || mobileMenuOpen) && (
                    <span className="flex-1 truncate">{item.label}</span>
                  )}
                  {item.badge !== undefined && item.badge > 0 && (sidebarOpen || mobileMenuOpen) && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${item.badgeColor || 'bg-amber-500'}`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Dedicated Admin Logout */}
        <div className="p-4 border-t border-[#1C262A] light:border-slate-200 space-y-3">
          {(sidebarOpen || mobileMenuOpen) ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-800 light:bg-emerald-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                R
              </div>
              <div className="overflow-hidden flex-1">
                <p className="text-xs font-bold text-white light:text-slate-900 truncate">Rajesh Sharma</p>
                <p className="text-[10px] text-emerald-400 light:text-emerald-700 font-semibold truncate">Shop Manager</p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 rounded-full bg-emerald-800 light:bg-emerald-600 flex items-center justify-center text-xs font-bold text-white">
                R
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-rose-950/60 light:bg-rose-100 border border-rose-600/40 light:border-rose-300 hover:bg-rose-900/60 light:hover:bg-rose-200 text-rose-300 light:text-rose-800 text-xs font-bold uppercase tracking-wider transition-all"
            title="Log Out of Branch"
          >
            <LogOut className="w-3.5 h-3.5" />
            {(sidebarOpen || mobileMenuOpen) && <span>Exit / Log Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 bg-[#070A0B] light:bg-slate-50 p-4 sm:p-8 lg:p-10 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-8">
          {children}
        </div>
      </main>

    </div>
  );
}
