/**
 * Типы для Supabase Database
 * 
 * После создания таблиц в Supabase, сгенерируй типы командой:
 * npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/database.types.ts
 * 
 * Примерная структура таблиц для SAMGA:
 */

export interface Database {
  public: {
    Tables: {
      /** Профили пользователей */
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          disability_type: string | null;
          city: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          disability_type?: string | null;
          city?: string | null;
        };
        Update: {
          full_name?: string | null;
          avatar_url?: string | null;
          disability_type?: string | null;
          city?: string | null;
        };
      };
      /** Доступные места (пандусы, лифты и т.д.) */
      accessible_places: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          category: 'ramp' | 'elevator' | 'parking' | 'toilet' | 'entrance' | 'other';
          latitude: number;
          longitude: number;
          address: string;
          rating: number;
          verified: boolean;
          created_by: string;
          created_at: string;
          photos: string[];
        };
        Insert: {
          name: string;
          description?: string | null;
          category: 'ramp' | 'elevator' | 'parking' | 'toilet' | 'entrance' | 'other';
          latitude: number;
          longitude: number;
          address: string;
          created_by: string;
          photos?: string[];
        };
        Update: {
          name?: string;
          description?: string | null;
          rating?: number;
          verified?: boolean;
          photos?: string[];
        };
      };
      /** Скидки и предложения */
      discounts: {
        Row: {
          id: string;
          title: string;
          description: string;
          discount_percent: number;
          company_name: string;
          company_logo: string | null;
          category: string;
          valid_until: string | null;
          promo_code: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          title: string;
          description: string;
          discount_percent: number;
          company_name: string;
          company_logo?: string | null;
          category: string;
          valid_until?: string | null;
          promo_code?: string | null;
        };
        Update: {
          title?: string;
          description?: string;
          discount_percent?: number;
          is_active?: boolean;
        };
      };
      /** Курсы обучения */
      courses: {
        Row: {
          id: string;
          title: string;
          description: string;
          category: string;
          difficulty: 'beginner' | 'intermediate' | 'advanced';
          duration_hours: number;
          thumbnail: string | null;
          instructor_name: string;
          is_free: boolean;
          price: number | null;
          lessons_count: number;
          enrolled_count: number;
          rating: number;
          created_at: string;
        };
        Insert: {
          title: string;
          description: string;
          category: string;
          difficulty: 'beginner' | 'intermediate' | 'advanced';
          duration_hours: number;
          thumbnail?: string | null;
          instructor_name: string;
          is_free?: boolean;
          price?: number | null;
        };
        Update: {
          title?: string;
          description?: string;
          rating?: number;
          enrolled_count?: number;
        };
      };
    };
  };
}
