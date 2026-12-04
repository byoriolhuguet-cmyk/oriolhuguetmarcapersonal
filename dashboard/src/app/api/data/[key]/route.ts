import { NextRequest, NextResponse } from 'next/server';
import { backend, getRaw, setRaw } from '@/lib/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const OK = /^[a-zA-Z0-9:_.\-]{1,90}$/;

export async function GET(_: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!OK.test(key)) return NextResponse.json({ error: 'bad key' }, { status: 400 });
  const raw = await getRaw(key);
  if (!raw) return NextResponse.json({ value: null, t: 0, backend });
  try { const o = JSON.parse(raw); return NextResponse.json({ value: o.v, t: o.t || 0, backend }); }
  catch { return NextResponse.json({ value: null, t: 0, backend }); }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!OK.test(key)) return NextResponse.json({ error: 'bad key' }, { status: 400 });
  const text = await req.text();
  if (text.length > 900_000) return NextResponse.json({ error: 'too large' }, { status: 413 });
  let body: any;
  try { body = JSON.parse(text); } catch { return NextResponse.json({ error: 'bad json' }, { status: 400 }); }
  await setRaw(key, JSON.stringify({ v: body.value, t: Number(body.t) || Date.now() }));
  return NextResponse.json({ ok: true, backend });
}
