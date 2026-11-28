'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useCMS } from '@/context/CMSContext';
import { Phone, Mail, MapPin, Instagram, Facebook, Youtube, Clock, MessageCircle } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();
  const { site } = useCMS();

  // If inside an admin or dashboard route, user footer remains completely hidden
  if (pathname.startsWith('/shop-admin') || pathname.startsWith('/super-admin') || pathname.startsWith('/dashboard') || pathname.startsWith('/cms')) {
    return null;
  }

  const salonTitle = site?.salonName || site?.siteName || 'ROHITROYAL';
  const salonTagline = site?.tagline || 'Contemporary barber sanctuary engineered for gentlemen who demand bespoke precision, classic hot towel craft, and high-tech digital booking.';
  const salonAddress = site?.address || 'Shop 104, Royal Crest Galleria, Link Road, Mumbai, Maharashtra 400053';
  const salonPhone = site?.phone || '+91 98765 43210';
  const salonEmail = site?.email || 'contact@rohitroyalsaloon.com';
  const salonHours = site?.workingHours || site?.openingHours || 'Mon - Sun: 09:00 AM - 09:30 PM';
  const whatsappNum = site?.whatsappNumber ? site.whatsappNumber.replace(/[^0-9]/g, '') : '919876543210';

  return (
    <footer id="contact" className="bg-[#09030A] light:bg-[#FAF2F6] border-t border-[#2C0F27] light:border-pink-200 text-[#F8FAFC]/70 light:text-slate-600 text-xs mt-10 sm:mt-16 scroll-mt-24 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10 sm:space-y-12">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          
          {/* 1. Brand & Logo */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 flex items-center justify-center p-1 rounded-xl bg-[#180B1B] light:bg-white border border-[#2C0F27] light:border-pink-200 shadow-sm">
                <Image
                  src={site?.logoUrl || '/logo.png'}
                  alt="RohitRoyal Saloon Crest"
                  width={44}
                  height={44}
                  className="object-contain drop-shadow-[0_4px_12px_rgba(194,24,91,0.5)]"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif font-black tracking-wider text-lg text-white light:text-slate-900 uppercase">
                  {salonTitle}
                </span>
                <span className="text-[10px] tracking-[0.3em] text-[#E0F2FE] light:text-[#C2185B] font-bold uppercase">
                  SALOON & SPA
                </span>
              </div>
            </div>
            
            <p className="text-xs text-[#F8FAFC]/60 light:text-slate-600 leading-relaxed font-light">
              {salonTagline}
            </p>

            <div className="flex items-center gap-3 pt-2 text-[#E0F2FE] light:text-[#C2185B]">
              <a
                href={site?.instagramUrl || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-[#180B1B] light:bg-slate-100 border border-[#2C0F27] light:border-slate-300 flex items-center justify-center hover:border-[#C2185B] hover:text-[#C2185B] transition-all"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={site?.facebookUrl || 'https://facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-[#180B1B] light:bg-slate-100 border border-[#2C0F27] light:border-slate-300 flex items-center justify-center hover:border-[#C2185B] hover:text-[#C2185B] transition-all"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={site?.youtubeUrl || 'https://youtube.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-[#180B1B] light:bg-slate-100 border border-[#2C0F27] light:border-slate-300 flex items-center justify-center hover:border-[#C2185B] hover:text-[#C2185B] transition-all"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* 2. Quick Links */}
          <div className="space-y-4">
            <h4 className="font-serif font-bold text-sm tracking-[0.15em] uppercase text-white light:text-slate-900">
              Navigation
            </h4>
            <ul className="space-y-2.5 font-light">
              <li>
                <Link href="/" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] light:text-slate-600 transition-colors">Home Studio</Link>
              </li>
              <li>
                <Link href="/#services" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] light:text-slate-600 transition-colors">Grooming & Menu</Link>
              </li>
              <li>
                <Link href="/blogs" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] light:text-slate-600 transition-colors">Grooming Journal</Link>
              </li>
              <li>
                <Link href="/#gallery" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] light:text-slate-600 transition-colors">Curated Gallery</Link>
              </li>
              <li>
                <Link href="/salons" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] light:text-slate-600 transition-colors">Studio Locations & Hours</Link>
              </li>
              <li>
                <Link href="/freelancers" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] light:text-slate-600 transition-colors">Freelancer Marketplace</Link>
              </li>
              <li>
                <Link href="/join-as-freelancer" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] light:text-slate-600 transition-colors">Join as Freelancer</Link>
              </li>
              <li>
                <Link href="/appointments" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] light:text-slate-600 transition-colors">My Appointments</Link>
              </li>
              <li>
                <Link href="/#booking" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] light:text-slate-600 transition-colors">Instant Appointment</Link>
              </li>
            </ul>
          </div>

          {/* 3. Opening Hours */}
          <div className="space-y-4">
            <h4 className="font-serif font-bold text-sm tracking-[0.15em] uppercase text-white light:text-slate-900">
              Operating Hours
            </h4>
            <ul className="space-y-2 font-light text-xs">
              <li className="flex justify-between border-b border-[#2C0F27] light:border-pink-200 pb-1.5">
                <span>Working Schedule</span>
                <span className="text-[#E0F2FE] light:text-[#C2185B] font-semibold">{salonHours}</span>
              </li>
              <li className="pt-2 text-[11px] text-[#F8FAFC]/50 light:text-slate-500 leading-relaxed">
                Private VIP suite bookings available upon prior digital reservation.
              </li>
            </ul>
          </div>

          {/* 4. Location & Contact */}
          <div className="space-y-4">
            <h4 className="font-serif font-bold text-sm tracking-[0.15em] uppercase text-white light:text-slate-900">
              Flagship Studio
            </h4>
            <ul className="space-y-3 font-light text-gray-300 light:text-slate-600">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C2185B] shrink-0 mt-0.5" />
                <span>{salonAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C2185B] shrink-0" />
                <span>{salonPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C2185B] shrink-0" />
                <span>{salonEmail}</span>
              </li>
              <li className="pt-2">
                <a
                  href={`https://wa.me/${whatsappNum}?text=Hello%20${encodeURIComponent(salonTitle)}!`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#25D366]/20 border border-[#25D366]/50 text-[#25D366] font-semibold text-[11px] hover:bg-[#25D366] hover:text-black transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Direct WhatsApp Line</span>
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#2C0F27] light:border-pink-200 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#F8FAFC]/50 light:text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} {salonTitle}. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/about" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] transition-colors">Privacy Policy</Link>
            <Link href="/about" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] transition-colors">Terms of Service</Link>
            <Link href="/about" className="hover:text-[#E0F2FE] light:hover:text-[#C2185B] transition-colors">Hygiene & Safety Protocols</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
