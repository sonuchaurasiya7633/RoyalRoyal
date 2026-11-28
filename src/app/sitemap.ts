import { MetadataRoute } from 'next';
import { connectDB } from '@/lib/mongodb';
import { CMSContentModel } from '@/models';
import { INITIAL_SALONS } from '@/data/initialData';
import { INITIAL_CMS_BLOGS } from '@/data/cmsData';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';
  const now = new Date().toISOString();

  // 1. Core Public Routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/salons`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/freelancers`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/join-as-freelancer`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/complaints`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  // 2. Dynamic Salon Routes
  const salonRoutes: MetadataRoute.Sitemap = INITIAL_SALONS.map((salon) => ({
    url: `${baseUrl}/salons/${salon.id}`,
    lastModified: salon.createdAt || now,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  // 3. Dynamic Blog Routes from MongoDB or Initial Data
  let blogList = INITIAL_CMS_BLOGS;
  try {
    await connectDB();
    if (CMSContentModel) {
      const cmsBlogDoc = await CMSContentModel.findOne({ key: 'cms_blogs' }).lean();
      if (cmsBlogDoc && Array.isArray((cmsBlogDoc as any).data)) {
        blogList = (cmsBlogDoc as any).data;
      }
    }
  } catch (err) {
    console.warn('[sitemap] Failed to fetch dynamic blogs from DB, using fallback initial data', err);
  }

  const blogRoutes: MetadataRoute.Sitemap = blogList
    .filter((b) => b.status === 'published' && b.slug)
    .map((blog) => ({
      url: `${baseUrl}/blogs/${blog.slug}`,
      lastModified: blog.updatedAt || blog.publishedAt || now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));

  return [...staticRoutes, ...salonRoutes, ...blogRoutes];
}
