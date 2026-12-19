'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  addToWishlist as apiAddToWishlist,
  clearWishlist as apiClearWishlist,
  getWishlist as apiGetWishlist,
  removeFromWishlist as apiRemoveFromWishlist,
  type WishlistItem,
} from '@/lib/api';
import { useToast } from './ToastContext';

interface WishlistContextValue {
  items: WishlistItem[];
  isWishlisted: (productId: string) => boolean;
  toggleItem: (productId: string) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clear: () => Promise<void>;
  refresh: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue>({
  items: [],
  isWishlisted: () => false,
  toggleItem: async () => {},
  removeItem: async () => {},
  clear: async () => {},
  refresh: async () => {},
});

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const { toast } = useToast();

  const refresh = useCallback(async () => {
    const next = await apiGetWishlist();
    setItems(next);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isWishlisted = useCallback(
    (productId: string) => items.some((i) => i.productId === productId || i.product?.id === productId),
    [items]
  );

  const toggleItem = useCallback(
    async (productId: string) => {
      try {
        if (isWishlisted(productId)) {
          const next = await apiRemoveFromWishlist(productId);
          setItems(next);
          toast('Removed from wishlist', 'info');
        } else {
          const next = await apiAddToWishlist(productId);
          setItems(next);
          toast('Saved to wishlist', 'success');
        }
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Wishlist action failed', 'error');
      }
    },
    [isWishlisted, toast]
  );

  const removeItem = useCallback(async (productId: string) => {
    const next = await apiRemoveFromWishlist(productId);
    setItems(next);
  }, []);

  const clear = useCallback(async () => {
    await apiClearWishlist();
    setItems([]);
  }, []);

  return (
    <WishlistContext.Provider value={{ items, isWishlisted, toggleItem, removeItem, clear, refresh }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
