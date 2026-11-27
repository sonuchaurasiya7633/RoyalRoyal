'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function FreelancerApplyRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/join-as-freelancer');
  }, [router]);

  return (
    <div className="p-8 text-center text-sm text-gray-400">
      Redirecting to Freelancer Application Portal...
    </div>
  );
}
