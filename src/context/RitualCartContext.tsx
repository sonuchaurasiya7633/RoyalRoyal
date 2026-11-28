'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

export interface RitualCartItem {
  id: string;
  title: string;
  price: number;
  durationMinutes: number;
  category?: string;
  image?: string;
  imageUrl?: string;
  desc?: string;
}

interface RitualCartContextType {
  items: RitualCartItem[];
  addItem: (item: RitualCartItem) => void;
  removeItem: (id: string) => void;
  toggleItem: (item: RitualCartItem) => boolean;
  clearCart: () => void;
  isInCart: (id: string) => boolean;
  totalPrice: number;
  totalMinutes: number;
  itemCount: number;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  proceedToBooking: () => void;
}

const RitualCartContext = createContext<RitualCartContextType | undefined>(undefined);

const STORAGE_KEY = 'rr_ritual_cart_items';

const DEFAULT_INITIAL_ITEM: RitualCartItem = {
  id: 'srv-haircut',
  title: 'Precision Haircut & Style',
  price: 750,
  durationMinutes: 45,
  category: 'HAIRCUT',
  image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80',
};

export function RitualCartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<RitualCartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed);
          setIsHydrated(true);
          return;
        }
      }
    } catch (e) {}

    // First time visitor starts with empty cart
    setItems([]);
    setIsHydrated(true);
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {}
  }, [items, isHydrated]);

  const addItem = useCallback((item: RitualCartItem) => {
    setItems((prev) => {
      if (prev.some((i) => i.id === item.id)) return prev;
      const updated = [...prev, item];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  }, []);

  const toggleItem = useCallback((item: RitualCartItem): boolean => {
    let added = false;
    setItems((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      let updated: RitualCartItem[];
      if (exists) {
        updated = prev.filter((i) => i.id !== item.id);
        added = false;
      } else {
        updated = [...prev, item];
        added = true;
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    return added;
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    } catch (e) {}
  }, []);

  const isInCart = useCallback((id: string) => {
    return items.some((i) => i.id === id);
  }, [items]);

  const totalPrice = items.reduce((sum, i) => sum + (Number(i.price) || 0), 0);
  const totalMinutes = items.reduce((sum, i) => sum + (Number(i.durationMinutes) || 0), 0);
  const itemCount = items.length;

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const proceedToBooking = useCallback(() => {
    setIsDrawerOpen(false);
    // If not on homepage, navigate to /#booking
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/') {
        window.location.href = '/#booking';
      } else {
        const el = document.getElementById('booking');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  }, []);

  return (
    <RitualCartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        toggleItem,
        clearCart,
        isInCart,
        totalPrice,
        totalMinutes,
        itemCount,
        isDrawerOpen,
        setIsDrawerOpen,
        openDrawer,
        closeDrawer,
        proceedToBooking,
      }}
    >
      {children}
    </RitualCartContext.Provider>
  );
}

export function useRitualCart() {
  const context = useContext(RitualCartContext);
  if (!context) {
    throw new Error('useRitualCart must be used within a RitualCartProvider');
  }
  return context;
}
