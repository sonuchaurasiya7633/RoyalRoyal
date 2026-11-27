'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2, AlertTriangle, AlertCircle, RefreshCw, X,
  UploadCloud, Trash2, Send, WifiOff, Sparkles, Check
} from 'lucide-react';

export type ToastType =
  | 'loading'
  | 'success'
  | 'publish'
  | 'upload'
  | 'delete'
  | 'error'
  | 'network'
  | 'validation'
  | 'syncWarning';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

interface ToastContextType {
  toasts: ToastItem[];
  showToast: (toast: Omit<ToastItem, 'id'>, customId?: string) => string;
  dismissToast: (id: string) => void;
  toast: {
    loading: (title?: string, description?: string) => string;
    success: (title?: string, description?: string, id?: string) => string;
    publish: (title?: string, description?: string, id?: string) => string;
    upload: (title?: string, description?: string, id?: string) => string;
    delete: (title?: string, description?: string, id?: string) => string;
    error: (title?: string, description?: string, id?: string) => string;
    network: (title?: string, description?: string, id?: string) => string;
    validation: (title?: string, description?: string, id?: string) => string;
    syncWarning: (title?: string, description?: string, id?: string) => string;
    dismiss: (id: string) => void;
  };
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (item: Omit<ToastItem, 'id'>, customId?: string) => {
      const id = customId || `toast_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const duration = item.duration ?? (item.type === 'loading' ? 0 : 4500);

      setToasts((prev) => {
        const existingIndex = prev.findIndex((t) => t.id === id);
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = { ...item, id };
          return updated;
        }
        return [
          ...prev.slice(-3), // Keep maximum 4 concurrent toasts
          { ...item, id },
        ];
      });

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }

      return id;
    },
    [dismissToast]
  );

  const toast = {
    loading: (title = 'Saving changes...', description = 'Your changes are being processed.') => {
      return showToast({ type: 'loading', title, description });
    },
    success: (
      title = 'Changes saved successfully!',
      description = 'Your changes have been securely saved to the database.',
      id?: string
    ) => {
      return showToast({ type: 'success', title, description }, id);
    },
    publish: (
      title = 'Published successfully!',
      description = 'Your latest content is now available on the public website.',
      id?: string
    ) => {
      return showToast({ type: 'publish', title, description }, id);
    },
    upload: (
      title = 'Image uploaded successfully!',
      description = 'Your image has been saved and linked to the selected section.',
      id?: string
    ) => {
      return showToast({ type: 'upload', title, description }, id);
    },
    delete: (
      title = 'Deleted successfully!',
      description = 'The selected content has been removed.',
      id?: string
    ) => {
      return showToast({ type: 'delete', title, description }, id);
    },
    error: (
      title = 'Unable to save changes.',
      description = 'Something went wrong. Please try again.',
      id?: string
    ) => {
      return showToast({ type: 'error', title, description }, id);
    },
    network: (
      title = 'Connection interrupted.',
      description = 'Please check your internet connection and try again.',
      id?: string
    ) => {
      return showToast({ type: 'network', title, description }, id);
    },
    validation: (
      title = 'Please check your inputs.',
      description = 'Complete all required fields before saving.',
      id?: string
    ) => {
      return showToast({ type: 'validation', title, description }, id);
    },
    syncWarning: (
      title = 'Changes saved — synchronization pending.',
      description = 'Your data is saved, but the website update is temporarily delayed.',
      id?: string
    ) => {
      return showToast({ type: 'syncWarning', title, description }, id);
    },
    dismiss: dismissToast,
  };

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'loading':
        return <RefreshCw className="w-5 h-5 text-sky-400 animate-spin shrink-0" />;
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
      case 'publish':
        return <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />;
      case 'upload':
        return <UploadCloud className="w-5 h-5 text-blue-400 shrink-0" />;
      case 'delete':
        return <Trash2 className="w-5 h-5 text-rose-400 shrink-0" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />;
      case 'network':
        return <WifiOff className="w-5 h-5 text-amber-400 shrink-0" />;
      case 'validation':
        return <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />;
      case 'syncWarning':
        return <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />;
    }
  };

  const getBorderColor = (type: ToastType) => {
    switch (type) {
      case 'loading':
        return 'border-sky-500/30 shadow-sky-500/10';
      case 'success':
        return 'border-emerald-500/40 shadow-emerald-500/10';
      case 'publish':
        return 'border-amber-500/40 shadow-amber-500/15';
      case 'upload':
        return 'border-blue-500/30 shadow-blue-500/10';
      case 'delete':
        return 'border-rose-500/30 shadow-rose-500/10';
      case 'error':
        return 'border-rose-500/50 shadow-rose-500/20';
      case 'network':
      case 'validation':
      case 'syncWarning':
        return 'border-amber-500/40 shadow-amber-500/15';
    }
  };

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast, toast }}>
      {children}

      {/* Centralized Toast Viewport */}
      <div
        aria-live="polite"
        className="fixed z-[99999] pointer-events-none flex flex-col gap-2.5 
          top-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:top-6 sm:w-96 max-w-full"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.9, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className={`pointer-events-auto relative overflow-hidden rounded-2xl bg-[#0D1214]/95 backdrop-blur-xl border p-4 shadow-2xl flex items-start gap-3.5 ${getBorderColor(
                t.type
              )}`}
            >
              {/* Type Indicator Icon */}
              <div className="pt-0.5">{getIcon(t.type)}</div>

              {/* Text Info */}
              <div className="flex-1 min-w-0 pr-2">
                <h4 className="text-xs font-bold text-white tracking-wide">{t.title}</h4>
                {t.description && (
                  <p className="text-[11px] text-gray-300 font-normal leading-relaxed mt-0.5">
                    {t.description}
                  </p>
                )}
              </div>

              {/* Close Button */}
              <button
                onClick={() => dismissToast(t.id)}
                className="text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
                aria-label="Close notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              {/* Progress Bar Animation (for auto-dismiss toasts) */}
              {t.type !== 'loading' && (
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: 4.5, ease: 'linear' }}
                  className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-amber-500 via-[#C2185B] to-emerald-400 opacity-60"
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context.toast;
}
