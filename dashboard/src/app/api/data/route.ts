import { NextRequest, NextResponse } from 'next/server';
import { backend, getRaw, setRaw } from '@/lib/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// La clave va en ?key= (no en un segmento dinámico): en Vercel, las rutas [param]
// con middleware + basePath daban INFINITE_LOOP_DETECTED.
const KEY = /^[a-zA-Z0-9:_.\-]{1,90}$/;
// Las claves «secret:» (enlaces privados de calendario) solo se leen desde el servidor
const OK = { test: (k: string) => KEY.test(k) && !k.startsWith('secret:') };

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get('key') || '';
  if (!OK.test(key)) return NextResponse.json({ error: 'bad key' }, { status: 400 });
  const raw = await getRaw(key);
  if (!raw) return NextResponse.json({ value: null, t: 0, backend });
  try { const o = JSON.parse(raw); return NextResponse.json({ value: o.v, t: o.t || 0, backend }); }
  catch { return NextResponse.json({ value: null, t: 0, backend }); }
}

export async function PUT(req: NextRequest) {
  const key = req.nextUrl.searchParams.get('key') || '';
  if (!OK.test(key)) return NextResponse.json({ error: 'bad key' }, { status: 400 });
  const text = await req.text();
  if (text.length > 900_000) return NextResponse.json({ error: 'too large' }, { status: 413 });
  let body: any;
  try { body = JSON.parse(text); } catch { return NextResponse.json({ error: 'bad json' }, { status: 400 }); }
  await setRaw(key, JSON.stringify({ v: body.value, t: Number(body.t) || Date.now() }));
  return NextResponse.json({ ok: true, backend });
}
