import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

/**
 * Hermetic E2E helper. Does nothing (404) unless the server was booted with
 * E2E_TEST_MODE=1 and the test Supabase shim installed its reset callback.
 */
export async function POST() {
  if (process.env.E2E_TEST_MODE !== '1') {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  // Touch the client so the in-memory shim boots on the very first request
  // after a cold start, before any page or API route has imported it.
  supabaseAdmin();
  if (typeof globalThis.__bpE2eResetDb !== 'function') {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
  globalThis.__bpE2eResetDb();
  return NextResponse.json({ ok: true });
}
