'use client';
import { AppProvider } from './AppProvider';

export default function AppProviderWrapper({ children }) {
  return <AppProvider>{children}</AppProvider>;
}
