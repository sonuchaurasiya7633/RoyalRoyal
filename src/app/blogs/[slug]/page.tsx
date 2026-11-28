import React from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Metadata } from 'next';
import { connectDB } from '@/lib/mongodb';
import { CMSContentModel } from '@/models';
import { INITIAL_CMS_BLOGS } from '@/data/cmsData';
import { Calendar, User, ArrowLeft, Tag, Clock, Share2, Sparkles, BookOpen } from 'lucide-react';

interface Props {
  params: { slug: string };
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rohitroyalbridge.com';

async function getBlogPost(slug: string) {
  let list = INITIAL_CMS_BLOGS;
  try {
    await connectDB();
    if (CMSContentModel) {
      const doc = await CMSContentModel.findOne({ key: 'cms_blogs' }).lean();
      if (doc && Array.isArray((doc as any).data)) {
        list = (doc as any).data;
      }
    }
  } catch (err) {
    console.warn('[getBlogPost] Fallback to initial blogs', err);
  }

  const post = list.find((b) => b.slug === slug && b.status === 'published');
  return post || null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getBlogPost(params.slug);
  if (!post) {
    return {
      title: 'Article Not Found | Rohit Royal Bridge',
    };
  }

  const title = post.metaTitle || `${post.title} | Rohit Royal Bridge`;
  const description = post.metaDescription || post.excerpt;

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/blogs/${post.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/blogs/${post.slug}`,
      siteName: 'Rohit Royal Bridge',
      images: [
        {
          url: post.coverImageUrl || '/logo.png',
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
      type: 'article',
      publishedTime: post.publishedAt || post.createdAt,
      authors: [post.authorName || 'Rohit Verma'],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [post.coverImageUrl || '/logo.png'],
      creator: '@rohitroyal',
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getBlogPost(params.slug);
  if (!post) {
    notFound();
  }

  const articleStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${siteUrl}/blogs/${post.slug}/#article`,
    headline: post.title,
    description: post.excerpt,
    image: post.coverImageUrl || `${siteUrl}/images/hero-banner.png`,
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt || post.publishedAt || post.createdAt,
    author: {
      '@type': 'Person',
      name: post.authorName || 'Rohit Verma',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Rohit Royal Bridge',
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/blogs/${post.slug}`,
    },
  };

  const breadcrumbStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Journal',
        item: `${siteUrl}/blogs`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `${siteUrl}/blogs/${post.slug}`,
      },
    ],
  };

  return (
    <>
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleStructuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbStructuredData) }}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <Link href="/blogs" className="hover:text-white transition-colors">Journal</Link>
          <span>/</span>
          <span className="text-[#C2185B] font-medium truncate max-w-xs">{post.title}</span>
        </div>

        {/* Back Link */}
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Journal</span>
        </Link>

        {/* Article Header */}
        <header className="space-y-4">
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <span
                  key={t}
                  className="px-3 py-1 rounded-full bg-[#180B1B] text-[#E0F2FE] border border-[#C2185B]/30 text-[11px] font-bold uppercase tracking-wider"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-3xl sm:text-5xl font-serif font-black text-white light:text-slate-900 leading-tight">
            {post.title}
          </h1>

          <p className="text-sm sm:text-base text-gray-300 light:text-slate-600 font-light leading-relaxed">
            {post.excerpt}
          </p>

          <div className="flex items-center gap-4 py-4 border-y border-[#2C0F27] light:border-pink-200 text-xs text-gray-400">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#C2185B] to-amber-500 flex items-center justify-center text-white font-bold text-xs">
                {post.authorName ? post.authorName[0] : 'R'}
              </div>
              <span className="font-semibold text-white light:text-slate-900">{post.authorName || 'Rohit Verma'}</span>
            </div>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-IN', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>
        </header>

        {/* Featured Image */}
        {post.coverImageUrl && (
          <div className="relative h-72 sm:h-96 w-full rounded-3xl overflow-hidden shadow-2xl border border-[#2C0F27]">
            <Image
              src={post.coverImageUrl}
              alt={post.title}
              fill
              sizes="(max-width: 896px) 100vw, 896px"
              priority
              className="object-cover"
            />
          </div>
        )}

        {/* Main Content Body */}
        <div
          className="prose prose-invert max-w-none text-gray-200 light:text-slate-800 leading-relaxed space-y-6 pt-4 text-sm sm:text-base"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* CTA Footer */}
        <div className="biz-glass-panel p-8 rounded-3xl border border-[#C2185B]/40 text-center space-y-4 mt-12">
          <Sparkles className="w-8 h-8 text-[#C2185B] mx-auto" />
          <h2 className="text-2xl font-serif font-bold text-white light:text-slate-900">
            Experience Haute Grooming In Person
          </h2>
          <p className="text-xs text-gray-300 light:text-slate-600 max-w-md mx-auto">
            Book an architect-level haircut, hot towel shave, or custom grooming ritual with master craftsmen at Rohit Royal Bridge.
          </p>
          <Link
            href="/#booking"
            className="inline-block px-6 py-3 rounded-full bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] text-white font-bold text-xs uppercase tracking-wider shadow-lg hover:scale-105 transition-all"
          >
            Reserve Your Private Chair
          </Link>
        </div>
      </article>
    </>
  );
}
