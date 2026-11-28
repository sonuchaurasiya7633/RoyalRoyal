'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCMS } from '@/context/CMSContext';
import { INITIAL_CMS_BLOGS } from '@/data/cmsData';
import { BookOpen, Calendar, Clock, ArrowRight, Tag, User } from 'lucide-react';

export default function BlogsIndexPage() {
  const { blogs } = useCMS();
  const allBlogs = blogs && blogs.length > 0 ? blogs : INITIAL_CMS_BLOGS;
  const publishedBlogs = allBlogs.filter((b) => b.status === 'published');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full biz-glass-panel border border-[#C2185B]/40 text-[#E0F2FE] light:text-[#C2185B] text-xs font-semibold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5 text-[#C2185B]" />
          <span>The Royal Grooming Journal</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white light:text-slate-900">
          Editorial Insights & <span className="raspberry-gradient">Barber Craft</span>
        </h1>
        <p className="text-xs sm:text-sm text-gray-300 light:text-slate-600 leading-relaxed">
          Explore curated style blueprints, scalp health science, beard sculpt tutorials, and grooming wisdom from the master craftsmen at Rohit Royal Bridge.
        </p>
      </div>

      {/* Blog Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {publishedBlogs.map((post) => (
          <article
            key={post.id}
            className="biz-card-interactive rounded-3xl overflow-hidden border border-[#2C0F27] light:border-pink-200 flex flex-col justify-between group"
          >
            <div>
              {/* Cover Image */}
              <div className="relative h-56 w-full overflow-hidden bg-neutral-900">
                <Image
                  src={post.coverImageUrl || '/images/hero-banner.png'}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09030A] via-transparent to-transparent opacity-80" />
                {post.tags && post.tags.length > 0 && (
                  <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-[#E0F2FE] border border-[#C2185B]/40"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-3">
                <div className="flex items-center gap-3 text-[11px] text-gray-400">
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3 text-[#C2185B]" />
                    {post.authorName || 'Rohit Verma'}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <h2 className="font-serif font-bold text-xl text-white light:text-slate-900 group-hover:text-[#C2185B] transition-colors line-clamp-2">
                  {post.title}
                </h2>

                <p className="text-xs text-gray-300 light:text-slate-600 line-clamp-3 leading-relaxed font-light">
                  {post.excerpt}
                </p>
              </div>
            </div>

            {/* Read Link */}
            <div className="p-6 pt-0">
              <Link
                href={`/blogs/${post.slug}`}
                className="inline-flex items-center gap-2 text-xs font-bold text-[#E0F2FE] light:text-[#C2185B] group-hover:text-white transition-colors"
              >
                <span>Read Full Article</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
