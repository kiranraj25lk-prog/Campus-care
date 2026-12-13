import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://cdaxexyoabbdsrhxvaon.supabase.co';
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_2gPethq-Ra7pBw94-Miqqg_7mGVAM8b';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        // Avoid Navigator LockManager stalls on mobile Safari / Android WebViews
        lock: async (_name, _acquireTimeout, fn) => await fn()
      }
    })
  : null;
