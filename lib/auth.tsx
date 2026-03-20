'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  token: string;
  setToken: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState('');

  useEffect(() => {
    const stored = sessionStorage.getItem('td_admin_token');
    if (stored) setTokenState(stored);
  }, []);

  function setToken(t: string) {
    setTokenState(t);
    if (t) sessionStorage.setItem('td_admin_token', t);
    else sessionStorage.removeItem('td_admin_token');
  }

  function logout() {
    setToken('');
  }

  return (
    <AuthContext.Provider value={{ token, setToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
