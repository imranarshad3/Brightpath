export const PREFS_COOKIE = 'brightpath_prefs';
export const PREFS_MAX_AGE = 60 * 60 * 24 * 365;

export function parsePreferences(raw) {
  const prefs = { lang: 'en', theme: 'light' };
  if (!raw) return prefs;
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(decodeURIComponent(raw)) : raw;
    if (parsed && (parsed.lang === 'en' || parsed.lang === 'ur')) prefs.lang = parsed.lang;
    if (parsed && (parsed.theme === 'light' || parsed.theme === 'dark')) prefs.theme = parsed.theme;
  } catch {
    // Ignore malformed cookie values and fall back to defaults.
  }
  return prefs;
}

export function preferencesFromCookieStore(cookieStore) {
  try {
    const value = cookieStore?.get?.(PREFS_COOKIE)?.value;
    return parsePreferences(value);
  } catch {
    return parsePreferences(null);
  }
}

export function serializePreferences({ lang, theme }) {
  const safe = {
    lang: lang === 'ur' ? 'ur' : 'en',
    theme: theme === 'dark' ? 'dark' : 'light',
  };
  return `${PREFS_COOKIE}=${encodeURIComponent(JSON.stringify(safe))}; Path=/; Max-Age=${PREFS_MAX_AGE}; SameSite=Lax`;
}
