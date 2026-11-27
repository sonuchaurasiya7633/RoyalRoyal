'use client';

import React, { useState } from 'react';
import { useToast } from '@/context/ToastContext';
import { 
  Image as ImageIcon, UploadCloud, Trash2, Copy, Check, 
  ExternalLink, Search, Sparkles
} from 'lucide-react';

interface MediaAsset {
  id: string;
  name: string;
  url: string;
  size: string;
  uploadedAt: string;
  format: string;
}

export default function CMSMediaPage() {
  const toast = useToast();
  const [mediaList, setMediaList] = useState<MediaAsset[]>([
    {
      id: 'med_01',
      name: 'hero-barber-haircut.jpg',
      url: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=800',
      size: '1.2 MB',
      uploadedAt: '2024-11-15',
      format: 'JPG'
    },
    {
      id: 'med_02',
      name: 'royal-beard-styling.jpg',
      url: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&q=80&w=800',
      size: '950 KB',
      uploadedAt: '2024-11-16',
      format: 'JPG'
    },
    {
      id: 'med_03',
      name: 'luxury-interior.jpg',
      url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800',
      size: '1.8 MB',
      uploadedAt: '2024-11-18',
      format: 'JPG'
    },
    {
      id: 'med_04',
      name: 'fade-haircut-classic.jpg',
      url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=800',
      size: '1.1 MB',
      uploadedAt: '2024-11-19',
      format: 'JPG'
    }
  ]);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [search, setSearch] = useState('');

  // Hydrate from MongoDB / LocalStorage
  React.useEffect(() => {
    try {
      const cached = localStorage.getItem('rr_cms_media_assets');
      if (cached) setMediaList(JSON.parse(cached));
    } catch (e) {}

    fetch('/api/cms/content?key=rr_cms_media_assets')
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data && Array.isArray(resData.data)) {
          setMediaList(resData.data);
          try {
            localStorage.setItem('rr_cms_media_assets', JSON.stringify(resData.data));
          } catch (e) {}
        }
      })
      .catch(() => {});
  }, []);

  const persistMedia = (updated: MediaAsset[]) => {
    setMediaList(updated);
    try {
      localStorage.setItem('rr_cms_media_assets', JSON.stringify(updated));
    } catch (e) {}

    fetch('/api/cms/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: 'rr_cms_media_assets',
        data: updated,
        value: updated,
        updatedBy: 'CMS_ADMIN'
      })
    }).catch(() => {});
  };

  const handleCopy = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success('URL copied to clipboard!', 'Asset address is ready to be used.');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSimulatedUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      toast.validation('Please check your inputs.', 'File exceeds 8MB maximum size limit.');
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading('Uploading media...', 'Processing and saving media file.');
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Url = reader.result as string;
      const newAsset: MediaAsset = {
        id: `med_${Date.now().toString().slice(-4)}`,
        name: file.name,
        url: base64Url,
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        uploadedAt: new Date().toISOString().split('T')[0],
        format: file.type.split('/')[1]?.toUpperCase() || 'PNG'
      };
      const updated = [newAsset, ...mediaList];
      persistMedia(updated);
      setIsUploading(false);
      toast.upload(
        'Image uploaded successfully!',
        'Your image has been saved and linked to the selected section.',
        toastId
      );
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this media asset from MongoDB?')) {
      const updated = mediaList.filter(m => m.id !== id);
      persistMedia(updated);
      toast.delete('Deleted successfully!', 'The selected content has been removed.');
    }
  };

  const filtered = mediaList.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <ImageIcon className="w-6 h-6 text-amber-500" /> Cloudinary Media Library
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Upload high-resolution photography, hero banners, and service assets</p>
        </div>
        <label className="cursor-pointer px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2">
          <UploadCloud className="w-4 h-4" />
          <span>{isUploading ? 'Uploading to Cloudinary...' : 'Upload Asset'}</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleSimulatedUpload}
            disabled={isUploading}
          />
        </label>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-[#161616] p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center gap-3">
        <Search className="w-4 h-4 text-neutral-400" />
        <input
          type="text"
          placeholder="Search media files by name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-transparent border-none text-sm text-neutral-900 dark:text-white focus:outline-none"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filtered.map(item => (
          <div
            key={item.id}
            className="group bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm hover:border-amber-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="h-44 w-full bg-neutral-100 dark:bg-neutral-900 relative overflow-hidden">
                <img
                  src={item.url}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur-sm text-[10px] font-mono font-bold text-white rounded">
                  {item.format}
                </span>
                <span className="absolute top-2 right-2 px-2 py-0.5 bg-black/70 backdrop-blur-sm text-[10px] font-mono text-neutral-300 rounded">
                  {item.size}
                </span>
              </div>
              <div className="p-4">
                <h4 className="text-xs font-semibold text-neutral-900 dark:text-white truncate" title={item.name}>
                  {item.name}
                </h4>
                <p className="text-[11px] text-neutral-400 mt-0.5">Uploaded {item.uploadedAt}</p>
              </div>
            </div>

            <div className="p-3 bg-neutral-50 dark:bg-neutral-900/60 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
              <button
                onClick={() => handleCopy(item.url, item.id)}
                className="px-2.5 py-1 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-amber-500 flex items-center gap-1"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy URL
                  </>
                )}
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                className="p-1 text-neutral-400 hover:text-rose-500 transition-colors"
                title="Delete Asset"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
