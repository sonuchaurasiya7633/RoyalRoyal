import type { Metadata } from 'next';
import { INITIAL_SALONS } from '@/data/initialData';

interface Props {
  params: { id: string };
  children: React.ReactNode;
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const salon = INITIAL_SALONS.find((s) => s.id === params.id);
  if (!salon) {
    return {
      title: 'Salon Studio | Rohit Royal Bridge',
    };
  }

  const title = `${salon.name} | Rohit Royal Bridge`;
  const description = `${salon.tagline}. ${salon.description.slice(0, 140)}... Located at ${salon.address}, ${salon.city}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/salons/${salon.id}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/salons/${salon.id}`,
      siteName: 'Rohit Royal Bridge',
      images: [
        {
          url: salon.bannerImage || salon.images?.[0] || '/logo.png',
          width: 1200,
          height: 630,
          alt: salon.name,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [salon.bannerImage || '/logo.png'],
      creator: '@rohitroyal',
    },
  };
}

export default function SalonDetailLayout({ children }: Props) {
  return <>{children}</>;
}
