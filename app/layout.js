import './globals.css';
import './premium.css';
import { ClerkProvider } from '@clerk/nextjs';
import { Caveat, Playfair_Display, Noto_Naskh_Arabic, Noto_Nastaliq_Urdu, Poppins } from 'next/font/google';
import AppProvider from '../components/AppProviderWrapper';
import Header from '../components/Header';
import Footer from '../components/Footer';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-poppins',
});

const display = Playfair_Display({
  subsets: ['latin'],
  weight: ['700', '800'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-display',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
  variable: '--font-script',
});

const notoNastaliqUrdu = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-urdu-heading',
});

const notoNaskhArabic = Noto_Naskh_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-urdu-body',
});

export const metadata = {
  metadataBase: new URL('https://brightpath.edu.pk'),
  // Each page sets its own full, brand-qualified title (e.g. "About — BrightPath School"),
  // so no template is applied here to avoid doubled brand names.
  title: 'BrightPath School & LMS — Learn • Grow • Excel',
  description:
    'A modern bilingual learning platform for Play Group to Class 10. Quality education, modern learning, a better tomorrow.',
  applicationName: 'BrightPath School & LMS',
  keywords: ['BrightPath School', 'LMS', 'Lahore school', 'Play Group to Class 10', 'online learning'],
  icons: {
    icon: '/images/logo.png',
    apple: '/images/logo.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'BrightPath School & LMS',
    title: 'BrightPath School & LMS — Learn • Grow • Excel',
    description:
      'A modern bilingual learning platform for Play Group to Class 10. Quality education, modern learning, a better tomorrow.',
    images: ['/images/hero.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BrightPath School & LMS — Learn • Grow • Excel',
    description:
      'A modern bilingual learning platform for Play Group to Class 10. Quality education, modern learning, a better tomorrow.',
    images: ['/images/hero.jpg'],
  },
};

export const viewport = {
  themeColor: '#6e4cf5',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: '#5b3fe8',
          colorText: '#171530',
          borderRadius: '12px',
          fontFamily: 'var(--font-poppins), system-ui, sans-serif',
        },
      }}
    >
      <html
        lang="en"
        dir="ltr"
        className={`${poppins.variable} ${caveat.variable} ${display.variable} ${notoNastaliqUrdu.variable} ${notoNaskhArabic.variable}`}
      >
        <body className={poppins.className}>
          <AppProvider>
            <Header />
            <main id="main-content">{children}</main>
            <Footer />
          </AppProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
