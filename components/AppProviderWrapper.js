'use client';
import { AppProvider } from './AppProvider';

export default function AppProviderWrapper({ children, initialPrefs }) {
  return <AppProvider initialPrefs={initialPrefs}>{children}</AppProvider>;
}
