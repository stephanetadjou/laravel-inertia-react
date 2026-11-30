import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Header, Footer } from '@/components/Chrome';
import { BottomNav } from '@/components/BottomNav';
import { AnnonceFab } from '@/components/AnnonceFab';
import './globals.css';

const display = localFont({
  src: [
    { path: './fonts/Outfit-500.ttf', weight: '500' },
    { path: './fonts/Outfit-700.ttf', weight: '700' },
  ],
  variable: '--font-display',
  display: 'swap',
});

const body = localFont({
  src: [
    { path: './fonts/Inter-400.ttf', weight: '400' },
    { path: './fonts/Inter-500.ttf', weight: '500' },
    { path: './fonts/Inter-600.ttf', weight: '600' },
    { path: './fonts/Inter-700.ttf', weight: '700' },
  ],
  variable: '--font-body',
  display: 'swap',
});

const description = 'Votre meilleure version commence quand vous prenez soin de vous. Beauté, forme, santé et image : réservez les pros près de chez vous, avec leurs prix, leurs créneaux libres et leurs bons plans.';

export const metadata: Metadata = {
  metadataBase: new URL('https://connect.clientlyx.com'),
  title: { default: 'ConnectlyX · Votre meilleure version commence quand vous prenez soin de vous', template: '%s · ConnectlyX' },
  description,
  openGraph: { type: 'website', locale: 'fr_FR', siteName: 'ConnectlyX', description },
};

export const viewport: Viewport = { themeColor: '#2B1A3D', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-screen flex-col pb-16 font-sans antialiased md:pb-0">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <BottomNav />
        <AnnonceFab />
      </body>
    </html>
  );
}
