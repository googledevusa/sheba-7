import './globals.css';
import { LanguageProvider } from '@/lib/LanguageContext';
import { SiteConfigProvider } from '@/lib/SiteConfigContext';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://shebatravels.net';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Sheba Travels International — Umrah Packages, Custom Builder & Air Ticketing',
    template: '%s | Sheba Travels International',
  },
  description:
    'Plan your sacred Umrah journey from Bangladesh with Sheba Travels International. Compare curated Umrah packages, build a custom itinerary with live pricing, and book international flight tickets in Dhaka.',
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    alternateLocale: ['en_US'],
    url: SITE_URL,
    siteName: 'Sheba Travels International',
    title: 'Sheba Travels International — Umrah Packages, Custom Builder & Air Ticketing',
    description:
      'Curated Umrah packages, step-by-step custom package builder, and reliable air ticketing services from Dhaka, Bangladesh.',
    images: [
      {
        url: '/images/sheba-meta.png',
        width: 1903,
        height: 725,
        type: 'image/png',
        alt: 'Sheba Travels International — Umrah Packages & Air Ticketing',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sheba Travels International — Umrah Packages & Air Ticketing',
    description:
      'Compare Umrah packages, customize your Makkah & Madinah trip, and book flight tickets with Sheba Travels International.',
    images: ['/images/sheba-meta.png'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="bn"
      style={{
        '--font-bangla': "'Noto Sans Bengali', sans-serif",
        '--font-latin': "'Plus Jakarta Sans', sans-serif",
      }}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <LanguageProvider>
          <SiteConfigProvider>{children}</SiteConfigProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}