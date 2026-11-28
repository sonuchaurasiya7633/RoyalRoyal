import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

export const metadata: Metadata = {
  title: 'About Rohit Royal Bridge | Contemporary Barber Sanctuary & Heritage',
  description: 'Discover the legacy of Rohit Royal Bridge. Where regal barber tradition meets modern artistry, hospital-grade sterilization, and punctual five-star service in Delhi.',
  alternates: {
    canonical: `${siteUrl}/about`,
  },
  openGraph: {
    title: 'About Rohit Royal Bridge | Contemporary Barber Sanctuary & Heritage',
    description: 'Where regal barber tradition meets modern artistry, hospital-grade sterilization, and punctual five-star service.',
    url: `${siteUrl}/about`,
    siteName: 'Rohit Royal Bridge',
    images: [{ url: '/logo.png', width: 800, height: 800, alt: 'Rohit Royal Bridge Heritage' }],
    type: 'website',
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
