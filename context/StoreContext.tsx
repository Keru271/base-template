'use client';

import React, { createContext, useContext } from 'react';
import type { StorefrontThemeResponse, StoreInfo } from '@/lib/api';

interface StoreContextValue {
  store: StoreInfo;
  themeData: StorefrontThemeResponse;
  currency: string;
}

const defaultStore: StoreInfo = { name: 'Miordr Store', currency: 'USD' };

const StoreContext = createContext<StoreContextValue>({
  store: defaultStore,
  themeData: { store: defaultStore, currency: 'USD' },
  currency: 'USD',
});

export function StoreProvider({
  themeData,
  children,
}: {
  themeData: StorefrontThemeResponse;
  children: React.ReactNode;
}) {
  const store = themeData.store || defaultStore;
  const currency = store.currency || themeData.currency || 'USD';

  return (
    <StoreContext.Provider value={{ store, themeData, currency }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
