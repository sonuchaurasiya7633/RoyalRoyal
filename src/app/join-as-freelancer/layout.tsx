import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

export const metadata: Metadata = {
  title: 'Join As A Stylist Or Barber | Rohit Royal Bridge Partner Network',
  description: 'Join Delhi’s premier luxury grooming network. Apply today to partner with Rohit Royal Bridge as an independent stylist, barber, or aesthetician.',
  alternates: {
    canonical: `${siteUrl}/join-as-freelancer`,
  },
  openGraph: {
    title: 'Join As A Stylist Or Barber | Rohit Royal Bridge Partner Network',
    description: 'Join Delhi’s premier luxury grooming network as an independent stylist, barber, or aesthetician.',
    url: `${siteUrl}/join-as-freelancer`,
    siteName: 'Rohit Royal Bridge',
    images: [{ url: '/logo.png', width: 800, height: 800, alt: 'Join Rohit Royal Bridge' }],
    type: 'website',
  },
};

export default function JoinAsFreelancerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
