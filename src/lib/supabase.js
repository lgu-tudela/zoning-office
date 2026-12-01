import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseKey &&
    !String(supabaseUrl).includes('your-project') &&
    String(supabaseUrl).startsWith('https://')
);

/**
 * Public Supabase client using ONLY the anon/public key.
 * All sensitive data access is enforced via PostgreSQL Row Level Security (RLS)
 * and secure RPC / Edge Function boundaries.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false, // Safer with HashRouter on GitHub Pages
      },
    })
  : null;
