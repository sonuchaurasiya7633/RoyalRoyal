'use client';
import React, { useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import { CMSBlog } from '@/types/cms';
import { Plus, Edit2, Trash2, Eye, EyeOff, BookOpen, X, Check, Search } from 'lucide-react';

type FormData = Omit<CMSBlog, 'id' | 'createdAt' | 'updatedAt'>;
const EMPTY: FormData = { title: '', slug: '', excerpt: '', content: '', coverImageUrl: '', authorName: '', authorAvatar: '', tags: [], metaTitle: '', metaDescription: '', status: 'draft', publishedAt: undefined };

function toSlug(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

export default function CMSBlogsPage() {
  const { blogs, addBlog, updateBlog, deleteBlog } = useCMS();
  const [form, setForm] = useState<FormData>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [showing, setShowing] = useState(false);
  const [tagsInput, setTagsInput] = useState('');
  const [search, setSearch] = useState('');

  const filtered = blogs.filter(b => b.title.toLowerCase().includes(search.toLowerCase()));
  const openAdd = () => { setForm(EMPTY); setTagsInput(''); setEditing(null); setShowing(true); };
  const openEdit = (b: CMSBlog) => { setForm(b); setTagsInput(b.tags.join(', ')); setEditing(b.id); setShowing(true); };
  const close = () => { setShowing(false); setEditing(null); };
  const handleSave = () => {
    const finalForm = { ...form, tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean), publishedAt: form.status === 'published' ? new Date().toISOString() : undefined };
    if (editing) updateBlog(editing, finalForm); else addBlog(finalForm);
    close();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-white light:text-slate-900">Blog & Content</h2>
          <p className="text-xs text-gray-400 mt-1">{blogs.filter(b => b.status === 'published').length} published · {blogs.length} total</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-bold hover:bg-[#0055DD]">
          <Plus className="w-4 h-4" /> New Post
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search posts..."
          className="w-full pl-10 pr-4 py-3 bg-[#0D1214] border border-[#1A2426] rounded-xl text-sm text-white focus:outline-none focus:border-[#0066FF] placeholder:text-gray-500" />
      </div>

      <div className="space-y-3">
        {filtered.map(blog => (
          <div key={blog.id} className="bg-[#0D1214] light:bg-white border border-[#1A2426] light:border-slate-200 rounded-2xl overflow-hidden flex gap-4 p-4">
            {blog.coverImageUrl && (
              <img src={blog.coverImageUrl} alt={blog.title} className="w-24 h-24 rounded-xl object-cover shrink-0" />
            )}
            <div className="flex-1 overflow-hidden">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="text-sm font-bold text-white light:text-slate-900 line-clamp-1">{blog.title}</h3>
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${blog.status === 'published' ? 'bg-emerald-400/15 text-emerald-400' : 'bg-gray-700/50 text-gray-400'}`}>{blog.status}</span>
              </div>
              <p className="text-xs text-gray-400 light:text-slate-500 line-clamp-2 mb-2">{blog.excerpt}</p>
              <div className="flex flex-wrap gap-1 mb-2">
                {blog.tags.slice(0,3).map(tag => <span key={tag} className="text-[9px] font-semibold bg-[#0066FF]/15 text-[#00D2FF] px-2 py-0.5 rounded-full">#{tag}</span>)}
              </div>
              <p className="text-[10px] text-gray-500">By {blog.authorName} · {blog.publishedAt ? new Date(blog.publishedAt).toLocaleDateString('en-IN') : 'Draft'}</p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <button onClick={() => updateBlog(blog.id, { status: blog.status === 'published' ? 'draft' : 'published' })} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-[#00D2FF]">
                {blog.status === 'published' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
              <button onClick={() => openEdit(blog)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-blue-400"><Edit2 className="w-3.5 h-3.5" /></button>
              <button onClick={() => deleteBlog(blog.id)} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {showing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0D1214] border border-[#1A2426] rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white">{editing ? 'Edit Post' : 'New Post'}</h3>
              <button onClick={close} className="p-1.5 rounded-lg bg-[#12181A] text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {[
                { label: 'Title', key: 'title', full: true },
                { label: 'Slug (auto-generated)', key: 'slug' },
                { label: 'Author Name', key: 'authorName' },
                { label: 'Cover Image URL', key: 'coverImageUrl' },
                { label: 'Meta Title', key: 'metaTitle', full: true },
              ].map(f => (
                <div key={f.key} className={f.full ? 'md:col-span-2' : ''}>
                  <label className="block text-gray-400 mb-1">{f.label}</label>
                  <input value={(form as any)[f.key] || ''} onChange={e => {
                    const val = e.target.value;
                    setForm(prev => ({ ...prev, [f.key]: val, ...(f.key === 'title' ? { slug: toSlug(val) } : {}) }));
                  }}
                    className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
                </div>
              ))}
              <div className="md:col-span-2">
                <label className="block text-gray-400 mb-1">Excerpt</label>
                <textarea value={form.excerpt} onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))} rows={2}
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF] resize-none" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-400 mb-1">Content (HTML)</label>
                <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={6}
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF] resize-none font-mono text-[11px]" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Tags (comma-separated)</label>
                <input value={tagsInput} onChange={e => setTagsInput(e.target.value)}
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}
                  className="w-full px-3 py-2 bg-[#12181A] border border-[#202E33] rounded-xl text-white focus:outline-none focus:border-[#0066FF]">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className="md:col-span-2 flex gap-3 pt-2">
                <button onClick={handleSave} className="flex-1 py-2.5 rounded-xl bg-[#0066FF] text-white font-bold flex items-center justify-center gap-2"><Check className="w-4 h-4" /> Save Post</button>
                <button onClick={close} className="px-5 py-2.5 rounded-xl bg-[#12181A] text-gray-400 font-bold">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
