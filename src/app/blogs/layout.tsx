import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

export const metadata: Metadata = {
  title: 'Grooming Journal & Style Guides | Rohit Royal Bridge',
  description: 'Master barber insights, beard architecture guides, hair trend forecasts, and luxury grooming rituals from the masters at Rohit Royal Bridge.',
  alternates: {
    canonical: `${siteUrl}/blogs`,
  },
  openGraph: {
    title: 'Grooming Journal & Style Guides | Rohit Royal Bridge',
    description: 'Master barber insights, beard architecture guides, hair trend forecasts, and luxury grooming rituals.',
    url: `${siteUrl}/blogs`,
    siteName: 'Rohit Royal Bridge',
    images: [{ url: '/logo.png', width: 800, height: 800, alt: 'Rohit Royal Bridge Journal' }],
    type: 'website',
  },
};

export default function BlogsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
