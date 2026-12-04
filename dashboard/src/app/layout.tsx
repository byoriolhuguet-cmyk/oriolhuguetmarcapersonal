import type { Metadata, Viewport } from 'next';
import RegisterSW from '@/components/RegisterSW';
import './globals.css';

export const metadata: Metadata = {
  title: 'Oriol · Panel',
  robots: { index: false, follow: false },
  manifest: '/dashboard/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Panel', statusBarStyle: 'default' },
  icons: { icon: '/dashboard/icon-192.png', apple: '/dashboard/apple-icon.png' },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f4f1ea' }, { media: '(prefers-color-scheme: dark)', color: '#13120e' }],
};

export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="es"><body>{children}<RegisterSW /></body></html>);
}
