'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CMSIndexPage() {
  const router = useRouter();

  useEffect(() => {
    const adminToken = localStorage.getItem('rr_cms_token');
    if (adminToken) {
      router.replace('/cms/dashboard');
    } else {
      router.replace('/cms/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-[#070A0B] flex items-center justify-center text-xs text-gray-400">
      Loading CMS Portal...
    </div>
  );
}
