import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project-id.supabase.co' &&
    supabaseAnonKey !== 'your-anon-public-api-key'
);

// Diagnostic warning for production / staging deployments
if (!isSupabaseConfigured && typeof window !== 'undefined') {
  console.warn(
    '[TrueNest Vercel Deployment] Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are missing or set to placeholders. Set these in Vercel Project Settings > Environment Variables.'
  );
}

// Fallback dummy URL to prevent runtime crash if .env is unset during preview
const safeUrl = isSupabaseConfigured ? supabaseUrl : 'https://dummy.supabase.co';
const safeKey = isSupabaseConfigured ? supabaseAnonKey : 'dummy-key';

export const supabase = createClient<Database>(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10, // Keep within free Realtime quotas
    },
  },
});

export default supabase;

