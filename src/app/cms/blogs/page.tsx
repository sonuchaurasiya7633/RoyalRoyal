'use client';

import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { useToast } from '@/context/ToastContext';
import { 
  BookOpen, Plus, Trash2, Edit2, Search, CheckCircle, 
  Calendar, User, ArrowRight, Sparkles, RefreshCw
} from 'lucide-react';

export default function CMSBlogsPage() {
  const { blogs, addBlog, updateBlog, deleteBlog } = useCMS();
  const toast = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    category: 'Grooming Guide',
    excerpt: '',
    author: 'Rohit Royal',
    coverImage: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800'
  });

  const handleTogglePublish = (id: string, currentStatus?: string) => {
    const isCurrentlyPublished = currentStatus === 'published';
    const nextStatus = isCurrentlyPublished ? 'draft' : 'published';
    updateBlog(id, {
      status: nextStatus,
    });
    if (nextStatus === 'published') {
      toast.publish('Published successfully!', 'Article is now available on the public website.');
    } else {
      toast.success('Draft saved successfully', 'Article has been reverted to draft status.');
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this blog post from MongoDB?')) {
      deleteBlog(id);
      toast.delete('Deleted successfully!', 'The selected content has been removed.');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.title.trim()) {
      toast.validation('Please check your inputs.', 'Please enter an article title.');
      return;
    }

    addBlog({
      title: newPost.title,
      slug: newPost.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      excerpt: newPost.excerpt,
      content: newPost.excerpt,
      authorName: newPost.author,
      authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      tags: [newPost.category],
      metaTitle: `${newPost.title} | Rohit Royal Journal`,
      metaDescription: newPost.excerpt,
      status: 'published',
      coverImageUrl: newPost.coverImage,
      publishedAt: new Date().toISOString(),
    });

    setIsModalOpen(false);
    setNewPost({
      title: '',
      category: 'Grooming Guide',
      excerpt: '',
      author: 'Rohit Royal',
      coverImage: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800'
    });
    toast.publish('Published successfully!', 'Your latest content is now available on the public website.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-amber-500" /> Salon Journal & Blog Editor
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              MongoDB Atlas Synced
            </span>
          </div>
          <p className="text-neutral-500 text-sm mt-1">Publish grooming tips, styling journals and salon news to boost organic Google SEO</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> New Article
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {blogs.map(post => {
          const isPublished = post.status === 'published' || (post as any).isPublished === true;
          const cover = post.coverImageUrl || (post as any).coverImage || 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=800';
          const author = post.authorName || (post as any).author || 'Rohit Royal';
          const category = (post.tags && post.tags[0]) || (post as any).category || 'Grooming';
          const displayDate = post.publishedAt ? post.publishedAt.split('T')[0] : (post as any).date || 'Recent';

          return (
            <div
              key={post.id}
              className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm flex flex-col justify-between group hover:border-amber-500/50 transition-all"
            >
              <div>
                <div className="h-48 w-full bg-neutral-100 dark:bg-neutral-900 overflow-hidden relative">
                  <img
                    src={cover}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 bg-black/70 backdrop-blur-md text-amber-400 font-semibold text-xs rounded-full border border-amber-500/30">
                      {category}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                      isPublished ? 'bg-emerald-500 text-white' : 'bg-neutral-700 text-neutral-300'
                    }`}>
                      {isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs text-neutral-400 flex items-center gap-3 mb-2">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {displayDate}</span>
                    <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {author}</span>
                  </div>
                  <h3 className="font-bold text-lg text-neutral-900 dark:text-white mb-2">{post.title}</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-neutral-50 dark:bg-neutral-900/60 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                <button
                  onClick={() => handleTogglePublish(post.id, post.status)}
                  className="text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-amber-500 transition-colors"
                >
                  {isPublished ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  onClick={() => handleDelete(post.id)}
                  className="p-1 text-neutral-400 hover:text-rose-500 transition-colors"
                  title="Delete post"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1c1c1c] w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">Write Journal Article</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Article Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Barber Beard Maintenance"
                  value={newPost.title}
                  onChange={e => setNewPost({ ...newPost, title: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={newPost.category}
                    onChange={e => setNewPost({ ...newPost, category: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Author</label>
                  <input
                    type="text"
                    required
                    value={newPost.author}
                    onChange={e => setNewPost({ ...newPost, author: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Cover Image URL</label>
                <input
                  type="url"
                  value={newPost.coverImage}
                  onChange={e => setNewPost({ ...newPost, coverImage: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Short Excerpt</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Summary of the article..."
                  value={newPost.excerpt}
                  onChange={e => setNewPost({ ...newPost, excerpt: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-xs"
                >
                  Publish Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
