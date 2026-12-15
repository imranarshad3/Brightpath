'use client';
import { useEffect, useState } from 'react';

/**
 * Reads the signed-in user's Supabase profile and academic summary.
 *
 * Portal pages resolve the profile on the server and pass it in, so the first
 * paint already has the real name and class — no demo identity flash.
 */
export function useProfile(initialProfile = null) {
  const [profile, setProfile] = useState(initialProfile);
  const [academicSummary, setAcademicSummary] = useState(null);
  const [loading, setLoading] = useState(!initialProfile);

  useEffect(() => {
    if (initialProfile) return undefined;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/me', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) {
          setProfile(data.profile || null);
          setAcademicSummary(data.academicSummary || null);
        }
      } catch {
        // Signed out or offline
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialProfile]);

  return { profile, academicSummary, loading };
}
