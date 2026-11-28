import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

export const metadata: Metadata = {
  title: 'Verified Freelance Stylists & Home Services | Rohit Royal Bridge',
  description: 'Book verified top-tier freelance barbers, hairstylists, and beauty specialists for VIP home visits and on-demand grooming across Delhi NCR.',
  alternates: {
    canonical: `${siteUrl}/freelancers`,
  },
  openGraph: {
    title: 'Verified Freelance Stylists & Home Services | Rohit Royal Bridge',
    description: 'Book verified top-tier freelance barbers and beauty specialists for VIP home visits and on-demand grooming.',
    url: `${siteUrl}/freelancers`,
    siteName: 'Rohit Royal Bridge',
    images: [{ url: '/logo.png', width: 800, height: 800, alt: 'Rohit Royal Bridge Freelancers' }],
    type: 'website',
  },
};

export default function FreelancersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
