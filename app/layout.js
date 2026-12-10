import './globals.css';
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
  title: 'BrightPath School & LMS — Learn • Grow • Excel',
  description:
    'A modern bilingual learning platform for Play Group to Class 10. Quality education, modern learning, a better tomorrow.',
};

export default function RootLayout({ children }) {
  return (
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
  );
}
