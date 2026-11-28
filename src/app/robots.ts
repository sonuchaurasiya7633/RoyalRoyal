import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/cms/',
          '/dashboard/',
          '/shop-admin/',
          '/super-admin/',
          '/login',
          '/profile',
          '/appointments',
          '/booking-confirmation',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
