import { NextRequest, NextResponse } from 'next/server';
import { scryptSync, timingSafeEqual } from 'node:crypto';
import { COOKIE, signSession } from '@/lib/auth';
import { allow, clearLimit } from '@/lib/storage';

export const runtime = 'nodejs';

function verifyPassword(pw: string, stored: string) {
  const [scheme, n, salt, hash] = stored.split(':');
  if (scheme !== 'scrypt' || !n || !salt || !hash) return false;
  const key = scryptSync(pw, Buffer.from(salt, 'base64'), 64, { N: Number(n), r: 8, p: 1 });
  const h = Buffer.from(hash, 'base64');
  return key.length === h.length && timingSafeEqual(key, h);
}

export async function POST(req: NextRequest) {
  const stored = process.env.DASH_PASSWORD_HASH;
  const secret = process.env.SESSION_SECRET;
  if (!stored || !secret) return NextResponse.json({ error: 'Servidor sin configurar (faltan variables de entorno).' }, { status: 500 });

  const ip = (req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  if (!(await allow(ip, 8, 900))) return NextResponse.json({ error: 'Demasiados intentos. Espera 15 minutos.' }, { status: 429 });

  let pw = '';
  try { pw = String((await req.json()).password ?? ''); } catch {}
  if (!pw || pw.length > 200 || !verifyPassword(pw, stored)) {
    await new Promise((r) => setTimeout(r, 700));
    return NextResponse.json({ error: 'Contraseña incorrecta.' }, { status: 401 });
  }
  await clearLimit(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set({
    name: COOKIE, value: await signSession(secret, 30), httpOnly: true,
    secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
