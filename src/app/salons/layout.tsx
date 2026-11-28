import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

export const metadata: Metadata = {
  title: 'Premier Salons & Studios in Delhi NCR | Rohit Royal Bridge',
  description: 'Locate and book your private chair at Rohit Royal Bridge luxury salons in Connaught Place and South Extension. Zero queueing with instant online reservation.',
  alternates: {
    canonical: `${siteUrl}/salons`,
  },
  openGraph: {
    title: 'Premier Salons & Studios in Delhi NCR | Rohit Royal Bridge',
    description: 'Locate and book your private chair at Rohit Royal Bridge luxury salons. Instant online reservation.',
    url: `${siteUrl}/salons`,
    siteName: 'Rohit Royal Bridge',
    images: [{ url: '/logo.png', width: 800, height: 800, alt: 'Rohit Royal Bridge Studios' }],
    type: 'website',
  },
};

export default function SalonsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
