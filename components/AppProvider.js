'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { pickText, TRANSLATIONS } from '../lib/i18n';
import { serializePreferences } from '../lib/preferences';

const AppContext = createContext(null);

// Only legitimate user preferences are persisted to localStorage. School
// records (students, fees, results, notices, etc.) must never be cached in the
// browser as fake production data.
const STORAGE_KEY = 'brightpath_prefs_v1';

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const prefs = {};
    if (parsed.lang === 'ur' || parsed.lang === 'en') prefs.lang = parsed.lang;
    if (parsed.theme === 'dark' || parsed.theme === 'light') prefs.theme = parsed.theme;
    return prefs;
  } catch {
    return null;
  }
}

export function AppProvider({ children, initialPrefs = null }) {
  const saved = initialPrefs || loadPrefs();
  const [lang, setLangState] = useState(saved?.lang === 'ur' ? 'ur' : 'en');
  const [theme, setTheme] = useState(saved?.theme === 'dark' ? 'dark' : 'light');
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  const [hydrated, setHydrated] = useState(false);

  // Persist only theme and language — never school records or identities.
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ lang, theme }),
      );
    } catch {
      // Ignore storage quota issues
    }
    try {
      document.cookie = serializePreferences({ lang, theme });
    } catch {
      // Ignore cookie write issues
    }
  }, [lang, theme, hydrated]);

  // Synchronize <html lang>, dir, and data-theme without SSR mismatch
  useEffect(() => {
    const dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.documentElement.dataset.theme = theme;
  }, [lang, theme]);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = useCallback((message) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    if (message) toastTimer.current = setTimeout(() => setToast(''), 4000);
  }, []);

  const setLang = useCallback((nextLang) => {
    setLangState(nextLang === 'ur' ? 'ur' : 'en');
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'ur' : 'en'));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const dir = lang === 'ur' ? 'rtl' : 'ltr';
  const tr = useCallback((val) => pickText(val, lang), [lang]);

  return (
    <AppContext.Provider
      value={{
        lang,
        dir,
        t,
        tr,
        setLang,
        toggleLang,
        theme,
        toggleTheme,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          className="toast"
          role="status"
          aria-live="polite"
          data-testid="toast"
        >
          {toast}
          <button type="button" className="toast-close" onClick={() => showToast('')} aria-label="Dismiss">
            &times;
          </button>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
