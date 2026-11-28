import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

export const metadata: Metadata = {
  title: 'Customer Feedback & Redressal Concierge | Rohit Royal Bridge',
  description: 'We hold our artistry to the highest standard. Share your experience or submit feedback directly to the executive salon management team.',
  alternates: {
    canonical: `${siteUrl}/complaints`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function ComplaintsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
