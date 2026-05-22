import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/api';

export interface User {
  id: string | number;
  email: string;
  name?: string;
  full_name?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isConfigured: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: false,
  isConfigured: true,
  signUp: async () => ({ error: null }),
  signIn: async () => ({ error: null }),
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function loadSession() {
      try {
        const storedToken = await AsyncStorage.getItem('volunteer-token');
        const storedProfile = await AsyncStorage.getItem('volunteer-profile');
        if (storedToken && storedProfile) {
          setToken(storedToken);
          setUser(JSON.parse(storedProfile));
        }
      } catch (e) {
        console.warn('Failed to load session', e);
      }
    }
    loadSession();
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/volunteers/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, name: fullName }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to register');

      setToken(data.token);
      setUser(data.user);
      await AsyncStorage.setItem('volunteer-token', data.token);
      await AsyncStorage.setItem('volunteer-profile', JSON.stringify(data.user));
      await AsyncStorage.setItem('@samga_user_role', 'volunteer');
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/volunteers/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to login');

      setToken(data.token);
      setUser(data.user);
      await AsyncStorage.setItem('volunteer-token', data.token);
      await AsyncStorage.setItem('volunteer-profile', JSON.stringify(data.user));
      await AsyncStorage.setItem('@samga_user_role', 'volunteer');
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.removeItem('volunteer-token');
    await AsyncStorage.removeItem('volunteer-profile');
    await AsyncStorage.removeItem('@samga_user_role');
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, isConfigured: true, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
