import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// ============================================================
// 🔑 ВСТАВЬ СЮДА СВОИ КЛЮЧИ ОТ SUPABASE
// ============================================================
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// Проверка на валидность URL, чтобы избежать крэша при запуске
const isValidUrl = (url: string) => {
  try {
    return url.startsWith('http://') || url.startsWith('https://');
  } catch {
    return false;
  }
};

const finalUrl = isValidUrl(SUPABASE_URL) ? SUPABASE_URL : 'https://placeholder.supabase.co';
const finalKey = SUPABASE_ANON_KEY || 'placeholder';

export const supabase = createClient(finalUrl, finalKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/**
 * Проверяет, настроены ли ключи Supabase
 */
export function isSupabaseConfigured(): boolean {
  return (
    isValidUrl(SUPABASE_URL) &&
    !!SUPABASE_ANON_KEY
  );
}
