'use client';
import { useEffect, useState } from 'react';
import { E2E_COOKIE, getUserByKey, toClerkUser } from './users.js';

function readCookie(key) {
  if (typeof document === 'undefined') return null;
  for (const part of String(document.cookie || '').split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === key) return decodeURIComponent(rest.join('='));
  }
  return null;
}

export function ClerkProvider({ children }) {
  return children;
}

export function useUser() {
  const [state, setState] = useState({ loaded: false, user: null });
  useEffect(() => {
    const key = readCookie(E2E_COOKIE);
    const registryUser = getUserByKey(key);
    setState({ loaded: true, user: toClerkUser(registryUser) });
  }, []);
  return {
    isLoaded: state.loaded,
    isSignedIn: Boolean(state.user),
    user: state.user,
  };
}

export function useClerk() {
  return {
    openUserProfile() {
      if (typeof window !== 'undefined') window.location.assign('/profile');
    },
    signOut() {
      if (typeof document !== 'undefined') {
        document.cookie = `${E2E_COOKIE}=; Max-Age=0; path=/`;
      }
      if (typeof window !== 'undefined') window.location.assign('/');
    },
    async signOutOne() {
      if (typeof document !== 'undefined') {
        document.cookie = `${E2E_COOKIE}=; Max-Age=0; path=/`;
      }
    },
  };
}

export function UserButton({ afterSignOutUrl = '/' }) {
  const { user } = useUser();
  if (!user) return null;
  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` || 'BP';
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof document !== 'undefined') {
          document.cookie = `${E2E_COOKIE}=; Max-Age=0; path=/`;
        }
        if (typeof window !== 'undefined') window.location.assign(afterSignOutUrl);
      }}
      title={user.fullName || user.primaryEmailAddress?.emailAddress || 'Account'}
      aria-label={user.fullName || 'Account'}
      style={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        border: '1px solid var(--border)',
        background: 'var(--purple)',
        color: '#fff',
        fontWeight: 700,
        fontSize: '0.75rem',
        cursor: 'pointer',
      }}
    >
      {initials.toUpperCase()}
    </button>
  );
}

export function SignIn() {
  return (
    <div className="auth-clerk-card card" style={{ padding: 24, maxWidth: 420 }}>
      <h2 style={{ marginTop: 0 }}>Sign in to BrightPath</h2>
      <p style={{ color: 'var(--muted)' }}>
        This build is running in hermetic E2E test mode. Sessions are provided by the test
        fixture cookie instead of a live Clerk instance.
      </p>
      <a className="btn" href="/portals">
        View portals
      </a>
    </div>
  );
}

export function SignUp() {
  return (
    <div className="auth-clerk-card card" style={{ padding: 24, maxWidth: 420 }}>
      <h2 style={{ marginTop: 0 }}>Create a BrightPath account</h2>
      <p style={{ color: 'var(--muted)' }}>
        Sign-up is disabled while the hermetic E2E test harness is active.
      </p>
    </div>
  );
}
