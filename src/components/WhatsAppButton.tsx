'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const phoneNumber = '919876543210';
  const defaultMessage = encodeURIComponent('Hello RohitRoyal Saloon! I would like to book a grooming appointment.');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Strictly suppressed anywhere on CMS, shop-admin, super-admin, or dashboard
  if (
    !pathname ||
    pathname.startsWith('/cms') ||
    pathname.includes('/cms') ||
    pathname.startsWith('/shop-admin') ||
    pathname.startsWith('/super-admin') ||
    pathname.startsWith('/dashboard')
  ) {
    return null;
  }

  return (
    <a
      href={`https://wa.me/${phoneNumber}?text=${defaultMessage}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2.5 p-3 sm:px-4 sm:py-3 rounded-full bg-[#25D366] text-black font-semibold text-xs tracking-wide shadow-2xl hover:bg-[#20ba59] hover:scale-105 active:scale-95 transition-all duration-300 group"
      aria-label="Book on WhatsApp"
    >
      <MessageCircle className="w-5 h-5 fill-black stroke-black group-hover:rotate-12 transition-transform duration-300" />
      <span className="hidden sm:inline font-bold">Book via WhatsApp</span>
    </a>
  );
}
