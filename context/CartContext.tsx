'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  addToCart as apiAddToCart,
  clearCart as apiClearCart,
  getCart as apiGetCart,
  removeFromCart as apiRemoveFromCart,
  trackEvent,
  updateCartItem as apiUpdateCartItem,
  type Cart,
} from '@/lib/api';
import { useToast } from './ToastContext';

interface CartContextValue {
  cart: Cart;
  loading: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  refreshCart: () => Promise<void>;
  addItem: (productId: string, quantity?: number, variantId?: string | null, openOnAdd?: boolean) => Promise<void>;
  updateItem: (itemId: string, quantity: number, productId?: string) => Promise<void>;
  removeItem: (itemId: string, productId?: string) => Promise<void>;
  clear: () => Promise<void>;
}

const emptyCart: Cart = {
  items: [],
  subtotal: 0,
  discount: 0,
  shipping: 0,
  tax: 0,
  total: 0,
  itemCount: 0,
};

const CartContext = createContext<CartContextValue>({
  cart: emptyCart,
  loading: false,
  isDrawerOpen: false,
  openDrawer: () => {},
  closeDrawer: () => {},
  refreshCart: async () => {},
  addItem: async () => {},
  updateItem: async () => {},
  removeItem: async () => {},
  clear: async () => {},
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [loading, setLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { toast } = useToast();

  const refreshCart = useCallback(async () => {
    try {
      const next = await apiGetCart();
      setCart(next);
    } catch {
      // keep current state
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = useCallback(
    async (productId: string, quantity = 1, variantId?: string | null, openOnAdd = true) => {
      setLoading(true);
      try {
        const next = await apiAddToCart({ productId, quantity, variantId });
        setCart(next);
        trackEvent('add_to_cart', { quantity, variantId }, productId);
        toast('Added to cart', 'success');
        if (openOnAdd) setIsDrawerOpen(true);
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Could not add item to cart', 'error');
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  const updateItem = useCallback(
    async (itemId: string, quantity: number, productId?: string) => {
      setLoading(true);
      try {
        const next = await apiUpdateCartItem({ itemId, productId, quantity });
        setCart(next);
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Could not update quantity', 'error');
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  const removeItem = useCallback(
    async (itemId: string, productId?: string) => {
      setLoading(true);
      try {
        const next = await apiRemoveFromCart({ itemId, productId });
        setCart(next);
        trackEvent('remove_from_cart', { itemId }, productId);
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Could not remove item', 'error');
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  const clear = useCallback(async () => {
    setLoading(true);
    try {
      const next = await apiClearCart();
      setCart(next);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        refreshCart,
        addItem,
        updateItem,
        removeItem,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
