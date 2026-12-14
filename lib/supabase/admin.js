import 'server-only';
import { createClient } from '@supabase/supabase-js';

let cached;

/**
 * Server-only Supabase client using the service-role key.
 * RLS is bypassed, so this must never be imported from a Client Component.
 */
export function supabaseAdmin() {
  if (cached) return cached;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.'
    );
  }

  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { 'X-Client-Info': 'brightpath-web' } },
  });

  return cached;
}
