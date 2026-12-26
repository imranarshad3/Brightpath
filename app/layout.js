import { siteOrigin } from '@/lib/site-origin';
import './globals.css';
import './premium.css';
import './home.css';
import './sections-views.css';
import './sections-pages.css';
import './sections-dash-a.css';
import './sections-dash-b.css';
import { cookies } from 'next/headers';
import { preferencesFromCookieStore } from '../lib/preferences';
import { ClerkProvider } from '@clerk/nextjs';
import AppProvider from '../components/AppProviderWrapper';
import Header from '../components/Header';
import Footer from '../components/Footer';


export const metadata = {
  metadataBase: new URL(siteOrigin()),
  // Each page sets its own full, brand-qualified title (e.g. "About — BrightPath School"),
  // so no template is applied here to avoid doubled brand names.
  title: 'BrightPath School & LMS — Learn • Grow • Excel',
  description:
    'A bilingual school platform for Play Group to Class 10 with attendance, results, fees, quizzes, timetable and notices in English and Urdu.',
  applicationName: 'BrightPath School & LMS',
  keywords: ['BrightPath School', 'LMS', 'Play Group to Class 10', 'online learning'],
  icons: {
    icon: '/images/logo.png',
    apple: '/images/logo.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'BrightPath School & LMS',
    title: 'BrightPath School & LMS — Learn • Grow • Excel',
    description:
      'A bilingual school platform for Play Group to Class 10 with attendance, results, fees, quizzes, timetable and notices in English and Urdu.',
    images: ['/images/school-classroom.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BrightPath School & LMS — Learn • Grow • Excel',
    description:
      'A bilingual school platform for Play Group to Class 10 with attendance, results, fees, quizzes, timetable and notices in English and Urdu.',
    images: ['/images/school-classroom.webp'],
  },
};

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#5b3fe8' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0a1f' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const initialPrefs = preferencesFromCookieStore(cookieStore);
  const dir = initialPrefs.lang === 'ur' ? 'rtl' : 'ltr';
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: 'var(--purple)',
          colorText: 'var(--ink)',
          colorTextSecondary: 'var(--muted)',
          colorBackground: 'var(--surface)',
          colorInputBackground: 'var(--surface-2)',
          colorInputText: 'var(--text)',
          colorBorder: 'var(--border)',
          colorDanger: 'var(--red)',
          colorSuccess: 'var(--green)',
          colorWarning: 'var(--amber)',
          colorNeutral: 'var(--text)',
          borderRadius: '12px',
          fontFamily: 'var(--font-poppins), system-ui, sans-serif',
        },
      }}
    >
      <html
        lang={initialPrefs.lang}
        dir={dir}
        data-theme={initialPrefs.theme}
        suppressHydrationWarning
      >
        <body>
          <AppProvider initialPrefs={initialPrefs}>
            <Header />
            <main id="main-content">{children}</main>
            <Footer />
          </AppProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
