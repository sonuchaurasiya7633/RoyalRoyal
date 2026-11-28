import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

export const metadata: Metadata = {
  title: 'Luxury Salon & Haute Grooming Services | Rohit Royal Bridge',
  description: 'Explore the full grooming menu at Rohit Royal Bridge: precision haircuts, royal beard sculpting, balayage, gold facials, and custom ritual packages in Delhi.',
  alternates: {
    canonical: `${siteUrl}/services`,
  },
  openGraph: {
    title: 'Luxury Salon & Haute Grooming Services | Rohit Royal Bridge',
    description: 'Explore our full grooming menu: precision haircuts, royal beard sculpting, balayage, gold facials, and custom ritual packages.',
    url: `${siteUrl}/services`,
    siteName: 'Rohit Royal Bridge',
    images: [{ url: '/logo.png', width: 800, height: 800, alt: 'Rohit Royal Bridge Services' }],
    type: 'website',
  },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
