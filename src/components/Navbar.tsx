'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useApp } from '@/context/AppContext';
import { useCMS } from '@/context/CMSContext';
import { useRitualCart } from '@/context/RitualCartContext';
import {
  Sun, Moon, Menu, X, ArrowRight, User, Calendar,
  MessageCircle, Sparkles, ShoppingBag, LogOut, CalendarCheck, ChevronDown
} from 'lucide-react';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { currentUser, logoutCustomer, loginDemoCustomer } = useApp();
  const { site } = useCMS();
  const { itemCount, openDrawer } = useRitualCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // If in admin dashboard, CMS or unified dashboard, user navbar remains completely isolated
  if (pathname.startsWith('/shop-admin') || pathname.startsWith('/super-admin') || pathname.startsWith('/dashboard') || pathname.startsWith('/cms')) {
    return null;
  }

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/#services' },
    { label: 'Portfolio', href: '/#gallery' },
    { label: 'Freelancers', href: '/freelancers' },
    { label: 'Studios', href: '/salons' },
    { label: 'About', href: '/about' },
    { label: 'Complaints', href: '/complaints' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#050B14]/95 light:bg-white/95 backdrop-blur-md border-b border-[#0E203C] light:border-slate-200 py-3 shadow-xl shadow-black/40 light:shadow-sm'
          : 'bg-[#050B14] light:bg-white backdrop-blur-md border-b border-white/10 light:border-slate-200/80 py-3.5 shadow-md shadow-black/20'
      }`}
    >
      {/* CMS Announcement Bar */}
      {site?.announcementBarEnabled && site?.announcementBarText && (
        <div className="bg-gradient-to-r from-[#0066FF] via-[#7928CA] to-[#C2185B] text-white text-[10px] sm:text-xs font-bold py-1.5 px-4 text-center tracking-wider mb-2 -mt-2">
          {site.announcementBarText}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Logo with uploaded luxury gold crest */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 p-0.5 shadow-lg shadow-amber-500/20 transition-transform duration-300 group-hover:scale-105">
              <div className="w-full h-full bg-[#050B14] light:bg-white rounded-[10px] flex items-center justify-center p-0.5 overflow-hidden">
                <Image
                  src="/logo.png"
                  alt="RohitRoyal Saloon Crest"
                  width={40}
                  height={40}
                  className="object-contain"
                  priority
                />
              </div>
            </div>
           
          </Link>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center space-x-8 text-xs font-semibold tracking-wider">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`transition-colors relative py-1 ${
                    isActive
                      ? 'text-white light:text-blue-600 font-bold'
                      : 'text-gray-300 light:text-slate-700 hover:text-[#00D2FF] light:hover:text-blue-600'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00D2FF] light:bg-blue-600 rounded-full shadow-[0_0_8px_#00D2FF]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Action Area */}
          {/* Action Area */}
          <div className="hidden sm:flex items-center gap-3">
            
            {/* Live Studio Status Pill */}
            <div className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B172B] light:bg-slate-100 border border-[#183159] light:border-slate-300 text-[11px] text-gray-300 light:text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Chairs Open</span>
            </div>

            {/* Notification Bell */}
            <NotificationBell role="CUSTOMER" />

            {/* Ritual Cart Button */}
            <button
              onClick={openDrawer}
              className="relative p-2 rounded-full border border-[#C2185B]/40 bg-[#160B1B] light:bg-pink-50 text-gray-200 light:text-slate-800 hover:border-[#C2185B] transition-colors shadow-sm"
              aria-label="Open Ritual Cart"
              title="Your Custom Ritual Cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#E0F2FE] light:text-[#C2185B]" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C2185B] text-white font-black text-[9px] flex items-center justify-center shadow-md animate-pulse">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full border border-[#162947] light:border-slate-300 bg-[#0C172A] light:bg-slate-100 text-gray-300 light:text-slate-700 hover:border-[#00D2FF] light:hover:border-blue-500 transition-colors shadow-sm"
              aria-label="Toggle Dark / Light Mode"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#00D2FF]" /> : <Moon className="w-4 h-4 text-blue-600" />}
            </button>

            {/* User Profile or Login Trigger */}
            {currentUser ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-pink-500/40 bg-[#160B1B] light:bg-pink-50 hover:border-[#C2185B] transition-all text-xs text-white light:text-slate-900 shadow-sm group"
                  aria-label="User Profile Menu"
                >
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-6 h-6 rounded-full object-cover border border-amber-400 shadow-sm"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#C2185B] via-[#E91E63] to-amber-500 flex items-center justify-center text-[10px] font-black text-white shadow-sm">
                      {currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}
                    </div>
                  )}
                  <div className="text-left hidden md:block">
                    <span className="font-bold text-[11px] block leading-tight text-white light:text-slate-900 group-hover:text-[#E0F2FE] light:group-hover:text-[#C2185B] transition-colors truncate max-w-[100px]">
                      {currentUser.name ? currentUser.name.split(' ')[0] : 'Member'}
                    </span>
                    <span className="text-[8px] text-amber-400 font-bold block leading-tight tracking-wider uppercase">
                      VIP Client
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover:text-white transition-colors" />
                </button>

                {/* Dropdown Menu */}
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-[#09030A] light:bg-white border border-[#2C0F27] light:border-pink-200 shadow-2xl p-3 z-50 text-xs space-y-1.5 animate-in fade-in duration-200">
                    <div className="p-2.5 rounded-xl bg-white/5 light:bg-pink-50/50 border border-white/5 light:border-pink-100 mb-1">
                      <div className="flex items-center gap-2">
                        {currentUser.avatar ? (
                          <img
                            src={currentUser.avatar}
                            alt={currentUser.name}
                            className="w-8 h-8 rounded-full object-cover border border-amber-400 shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#C2185B] to-amber-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                            {currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}
                          </div>
                        )}
                        <div className="overflow-hidden">
                          <p className="font-bold text-white light:text-slate-900 truncate">{currentUser.name}</p>
                          <p className="text-[10px] text-gray-400 truncate">{currentUser.email || currentUser.phone}</p>
                        </div>
                      </div>
                      <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[9px] font-extrabold text-amber-300 uppercase tracking-wider">
                        ★ Verified Client Access
                      </span>
                    </div>

                    <Link
                      href="/appointments"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-200 light:text-slate-800 hover:bg-[#1A0B1E] light:hover:bg-pink-50 hover:text-[#E0F2FE] light:hover:text-[#C2185B] transition-colors font-medium"
                    >
                      <CalendarCheck className="w-4 h-4 text-emerald-400" />
                      <span>My Bookings</span>
                    </Link>

                    <Link
                      href="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-200 light:text-slate-800 hover:bg-[#1A0B1E] light:hover:bg-pink-50 hover:text-[#E0F2FE] light:hover:text-[#C2185B] transition-colors font-medium"
                    >
                      <User className="w-4 h-4 text-[#00D2FF]" />
                      <span>Profile & Settings</span>
                    </Link>

                    <div className="border-t border-[#2C0F27] light:border-pink-100 pt-1.5 mt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          logoutCustomer();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-colors text-left font-semibold"
                      >
                        <LogOut className="w-4 h-4 text-rose-400" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-full border border-white/20 light:border-slate-300 bg-white/5 light:bg-slate-100 hover:border-[#E0F2FE] light:hover:border-[#C2185B] text-gray-200 light:text-slate-800 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm hover:scale-105"
                >
                  <User className="w-3.5 h-3.5 text-[#E0F2FE] light:text-[#C2185B]" />
                  <span>Login</span>
                </Link>
                <button
                  type="button"
                  onClick={() => loginDemoCustomer()}
                  className="hidden xl:flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider transition-all"
                  title="Instant 1-Click Demo VIP Access"
                >
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Demo</span>
                </button>
              </div>
            )}

            {/* Book Appointment CTA Button */}
            <Link
              href="/#booking"
              className="biz-button-primary px-5 py-2.5 rounded-full text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2"
            >
              <Calendar className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Book Appointment</span>
            </Link>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={openDrawer}
              className="relative p-2 rounded-full border border-[#C2185B]/40 bg-[#160B1B] light:bg-pink-50 text-gray-200 light:text-slate-800"
              aria-label="Open Ritual Cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#E0F2FE] light:text-[#C2185B]" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C2185B] text-white font-black text-[9px] flex items-center justify-center shadow-md">
                  {itemCount}
                </span>
              )}
            </button>
            <NotificationBell role="CUSTOMER" />
            
            {/* Mobile User Avatar / Login */}
            {currentUser ? (
              <Link
                href="/profile"
                className="w-8 h-8 rounded-full overflow-hidden border border-amber-400/80 flex items-center justify-center bg-gradient-to-tr from-[#C2185B] to-amber-500 text-white font-bold text-xs"
                title={currentUser.name}
              >
                {currentUser.avatar ? (
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}</span>
                )}
              </Link>
            ) : (
              <Link
                href="/login"
                className="p-2 rounded-full border border-white/20 light:border-slate-300 text-gray-200 light:text-slate-800"
                aria-label="Login"
                title="Login"
              >
                <User className="w-4 h-4 text-[#E0F2FE] light:text-[#C2185B]" />
              </Link>
            )}

            <button
              onClick={toggleTheme}
              className="p-2 rounded-full border border-[#162947] light:border-slate-300 text-[#00D2FF] light:text-blue-600"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-white light:text-slate-900 rounded-xl bg-[#0B172B] light:bg-slate-100 border border-[#183159] light:border-slate-300"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#00D2FF] light:text-blue-600" /> : <Menu className="w-5 h-5 text-white light:text-slate-900" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 max-w-7xl mx-auto bg-[#050B14]/98 light:bg-white/98 backdrop-blur-2xl rounded-2xl border border-[#00D2FF]/30 light:border-slate-200 p-6 space-y-5 animate-fade-in shadow-2xl">
          <nav className="flex flex-col space-y-2.5">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-200 light:text-slate-800 hover:bg-[#0066FF]/20 hover:text-[#00D2FF] light:hover:text-blue-600 transition-all flex items-center justify-between"
              >
                <span>{link.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#00D2FF]" />
              </Link>
            ))}
          </nav>

          {/* User Status / Login in Mobile Menu */}
          <div className="pt-3 border-t border-[#162744] light:border-slate-200 space-y-3">
            {currentUser ? (
              <div className="p-3.5 rounded-2xl bg-[#0B172B] light:bg-pink-50 border border-[#183159] light:border-pink-200 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-10 h-10 rounded-full object-cover border border-amber-400"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#C2185B] to-amber-500 flex items-center justify-center text-xs font-bold text-white">
                      {currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-white light:text-slate-900 text-xs">{currentUser.name}</p>
                    <p className="text-[10px] text-gray-400">{currentUser.email || currentUser.phone}</p>
                    <span className="text-[9px] text-amber-400 font-bold uppercase tracking-wider">★ VIP Client</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href="/appointments"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 px-3 rounded-xl bg-white/5 light:bg-white text-center text-xs font-semibold text-gray-200 light:text-slate-800 border border-white/10 light:border-slate-300 flex items-center justify-center gap-1.5"
                  >
                    <CalendarCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Bookings</span>
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 px-3 rounded-xl bg-white/5 light:bg-white text-center text-xs font-semibold text-gray-200 light:text-slate-800 border border-white/10 light:border-slate-300 flex items-center justify-center gap-1.5"
                  >
                    <User className="w-3.5 h-3.5 text-[#00D2FF]" />
                    <span>Profile</span>
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    logoutCustomer();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 rounded-xl text-center text-xs font-bold text-rose-400 hover:bg-rose-500/10 flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl bg-[#0B172B] light:bg-slate-100 border border-[#183159] light:border-slate-300 text-center text-xs font-bold text-white light:text-slate-800 flex items-center justify-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-[#00D2FF]" />
                  <span>Login / Sign In</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    loginDemoCustomer();
                    setMobileMenuOpen(false);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#E91E63] to-[#C2185B] text-white text-center text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Demo Login</span>
                </button>
              </div>
            )}

            <Link
              href="/#booking"
              onClick={() => setMobileMenuOpen(false)}
              className="biz-button-primary w-full py-3.5 rounded-full text-white font-extrabold text-xs uppercase tracking-wider text-center block shadow-lg"
            >
              Book Appointment Now
            </Link>
          </div>
        </div>
      )}

    </header>
  );
}
