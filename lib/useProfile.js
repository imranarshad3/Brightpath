'use client';
import { useEffect, useState } from 'react';

/**
 * Reads the signed-in user's Supabase profile. Returns null while loading and
 * for signed-out visitors, so pages can fall back to demo data.
 */
export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/me', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setProfile(data.profile || null);
      } catch {
        // Signed out or offline: keep the demo identity.
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { profile, loading };
}
