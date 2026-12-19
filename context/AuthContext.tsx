'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getCustomerProfile,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
  type CustomerProfile,
} from '@/lib/api';

interface AuthContextValue {
  customer: CustomerProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name?: string; firstName?: string; lastName?: string; email: string; password: string; phone?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  customer: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await getCustomerProfile();
      setCustomer(profile);
    } catch {
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await loginCustomer({ email, password });
      if (res.customer) setCustomer(res.customer);
      else await refreshProfile();
    },
    [refreshProfile]
  );

  const register = useCallback(
    async (payload: { name?: string; firstName?: string; lastName?: string; email: string; password: string; phone?: string }) => {
      const res = await registerCustomer(payload);
      if (res.customer) setCustomer(res.customer);
      else await refreshProfile();
    },
    [refreshProfile]
  );

  const logout = useCallback(async () => {
    await logoutCustomer();
    setCustomer(null);
  }, []);

  return (
    <AuthContext.Provider value={{ customer, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
