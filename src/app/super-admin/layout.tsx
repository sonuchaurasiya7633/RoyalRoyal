'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Shield, LayoutDashboard, Store, Users, FileCheck2, DollarSign,
  AlertTriangle, Settings, Menu, X, ChevronLeft, ChevronRight,
  LogOut, TrendingUp, Activity, Lock, Sun, Moon
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import NotificationBell from '@/components/NotificationBell';

interface SuperAdminLayoutProps {
  children: React.ReactNode;
}

export default function SuperAdminLayout({ children }: SuperAdminLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { salons, complaints, logoutAdmin } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // If on login page, render clean layout without sidebar
  if (pathname === '/super-admin/login') {
    return <div className="min-h-screen bg-[#070A0B] light:bg-slate-100 text-slate-100 light:text-slate-900">{children}</div>;
  }

  const pendingApprovals = salons.filter(s => !s.isApproved).length;
  const escalatedComplaints = complaints.filter(c => c.isEscalatedToSuperAdmin && c.status !== 'RESOLVED').length;

  const navItems = [
    { label: 'Platform Command', href: '/super-admin', icon: LayoutDashboard },
    { label: 'Network Salons', href: '/super-admin/salons', icon: Store, badge: pendingApprovals },
    { label: 'Shop Admins & Users', href: '/super-admin/users', icon: Users },
    { label: 'Audit & Escalations', href: '/super-admin/complaints', icon: AlertTriangle, badge: escalatedComplaints, badgeColor: 'bg-rose-500' },
    { label: 'Razorpay Finance & GMV', href: '/super-admin/finance', icon: DollarSign },
  ];

  const handleLogout = () => {
    logoutAdmin('SUPER_ADMIN');
    router.push('/super-admin/login');
  };

  return (
    <div className="min-h-screen bg-[#070A0B] light:bg-slate-50 text-slate-100 light:text-slate-900 flex flex-col md:flex-row transition-colors">
      
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-[#0D1214] light:bg-white border-b border-[#252015] light:border-slate-200 p-4 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0066FF] flex items-center justify-center text-white font-bold text-xs">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <span className="font-serif font-bold text-sm text-white light:text-slate-900 block leading-tight">RohitRoyal</span>
            <span className="text-[10px] text-[#00D2FF] light:text-blue-600 font-semibold tracking-wider uppercase">Super Admin Master</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <NotificationBell role="SUPER_ADMIN" />
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-[#162024] light:bg-slate-100 border border-[#202E33] light:border-slate-300 text-gray-300 light:text-slate-700 hover:border-blue-500 transition-colors"
            title="Toggle Dark / Light Mode"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#00D2FF]" /> : <Moon className="w-4 h-4 text-blue-600" />}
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
        className={`fixed md:sticky top-0 h-screen z-50 bg-[#0B0F10] light:bg-white border-r border-[#202E33] light:border-slate-200 flex flex-col justify-between transition-all duration-300 ${
          mobileMenuOpen ? 'left-0 w-64' : '-left-64 md:left-0'
        } ${sidebarOpen ? 'md:w-64' : 'md:w-20'}`}
      >
        <div>
          {/* Header */}
          <div className="h-20 border-b border-[#1C262A] light:border-slate-200 flex items-center justify-between px-5">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00D2FF] to-[#0055FF] flex items-center justify-center shrink-0 shadow-lg shadow-black/80">
                <Shield className="w-5 h-5 text-white" />
              </div>
              {(sidebarOpen || mobileMenuOpen) && (
                <div className="leading-tight">
                  <span className="font-serif font-bold text-base text-white light:text-slate-900 tracking-wide block">RohitRoyal</span>
                  <span className="text-[10px] text-[#00D2FF] light:text-blue-600 font-semibold tracking-wider uppercase">Enterprise Master</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <NotificationBell role="SUPER_ADMIN" />
              <button
                onClick={toggleTheme}
                className="p-1.5 rounded-lg bg-[#12181A] light:bg-slate-100 text-gray-400 light:text-slate-600 hover:text-white light:hover:text-black border border-[#202E33] light:border-slate-300"
                title="Toggle Dark / Light Mode"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-[#00D2FF]" /> : <Moon className="w-4 h-4 text-blue-600" />}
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

          {/* Super Admin Status Card */}
          {(sidebarOpen || mobileMenuOpen) && (
            <div className="p-4 mx-3 my-3 rounded-xl bg-gradient-to-br from-[#161B1C] to-[#12181A] light:from-slate-100 light:to-slate-200 border border-[#2E2818] light:border-slate-300 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-400 light:text-slate-600 uppercase tracking-widest font-bold">Privilege Level</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              </div>
              <p className="text-xs font-bold text-[#00D2FF] light:text-blue-600">Platform Owner (Master)</p>
              <p className="text-[10px] text-gray-400 light:text-slate-500">Central Ecosystem Authority</p>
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
                      ? 'bg-gradient-to-r from-blue-950/80 to-[#121B2A] light:from-blue-100 light:to-blue-50 border border-blue-500/50 light:border-blue-400 text-blue-300 light:text-blue-800 shadow-md shadow-black/40'
                      : 'text-gray-400 light:text-slate-600 hover:text-white light:hover:text-black hover:bg-[#12181A] light:hover:bg-slate-100 border border-transparent'
                  }`}
                  title={item.label}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#00D2FF] light:text-blue-600' : 'text-gray-400 light:text-slate-500'}`} />
                  {(sidebarOpen || mobileMenuOpen) && (
                    <span className="flex-1 truncate">{item.label}</span>
                  )}
                  {item.badge !== undefined && item.badge > 0 && (sidebarOpen || mobileMenuOpen) && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${item.badgeColor || 'bg-blue-600 text-white font-extrabold'}`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Dedicated Master Logout */}
        <div className="p-4 border-t border-[#1C262A] light:border-slate-200 space-y-3">
          {(sidebarOpen || mobileMenuOpen) ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-900 border border-blue-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                R
              </div>
              <div className="overflow-hidden flex-1">
                <p className="text-xs font-bold text-white light:text-slate-900 truncate">Rohit Royal</p>
                <p className="text-[10px] text-emerald-400 light:text-emerald-700 font-semibold truncate">Super Admin</p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 rounded-full bg-blue-900 border border-blue-500 flex items-center justify-center text-xs font-bold text-white">
                R
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-rose-950/60 light:bg-rose-100 border border-rose-600/40 light:border-rose-300 hover:bg-rose-900/60 light:hover:bg-rose-200 text-rose-300 light:text-rose-800 text-xs font-bold uppercase tracking-wider transition-all"
            title="Log Out of Master Control"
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
