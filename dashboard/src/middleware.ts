import { NextRequest, NextResponse } from 'next/server';
import { COOKIE, verifySession } from '@/lib/auth';

// /api/cron/daily y /api/whatsapp se protegen con su propio secreto (CRON_SECRET / firma de Meta)
const PUBLIC = ['/login', '/api/login', '/api/cron/daily', '/api/whatsapp'];
// Archivos de la app instalable (sin datos privados)
const ASSET = /^\/(manifest\.webmanifest|sw\.js|icon-oh-(192|512|maskable)\.png|apple-icon-oh\.png|logo-oh-mark\.svg)$/;

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname; // sin basePath
  if (PUBLIC.includes(path) || ASSET.test(path)) return NextResponse.next();
  const ok = await verifySession(req.cookies.get(COOKIE)?.value, process.env.SESSION_SECRET);
  if (ok) return NextResponse.next();
  if (path.startsWith('/api/')) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  return NextResponse.redirect(url);
}
export const config = { matcher: ['/', '/((?!_next/static|_next/image|favicon.ico).*)'] };
