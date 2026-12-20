import type { Metadata, Viewport } from 'next';
import RegisterSW from '@/components/RegisterSW';
import './globals.css';

export const metadata: Metadata = {
  title: 'Oriol Huguet · Panel',
  robots: { index: false, follow: false },
  manifest: '/dashboard/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Oriol Huguet', statusBarStyle: 'default' },
  icons: { icon: '/dashboard/icon-oh-192.png', apple: '/dashboard/apple-icon-oh.png' },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f3f5fa' }, { media: '(prefers-color-scheme: dark)', color: '#000e2b' }],
};

export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="es"><body>{children}<RegisterSW /></body></html>);
}
