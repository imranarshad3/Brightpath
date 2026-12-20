import { createMockSupabase } from '../../helpers/mockSupabase.js';
import { buildDataset } from './dataset.js';

function boot() {
  const db = createMockSupabase(buildDataset());
  globalThis.__bpE2eDb = db;
  globalThis.__bpE2eResetDb = () => {
    globalThis.__bpE2eDb = createMockSupabase(buildDataset());
    return true;
  };
  return db;
}

/**
 * Hermetic replacement for the server Supabase client. Every request in the
 * Node server process shares one in-memory database that can be reset by the
 * E2E-only reset endpoint between tests.
 */
export function supabaseAdmin() {
  if (!globalThis.__bpE2eDb) return boot();
  return globalThis.__bpE2eDb;
}
