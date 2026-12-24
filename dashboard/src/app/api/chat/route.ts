import { NextRequest, NextResponse } from 'next/server';
import { chatTurn } from '@/lib/server/commands';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { text } = await req.json().catch(() => ({}));
  if (typeof text !== 'string' || !text.trim() || text.length > 1000) return NextResponse.json({ error: 'text' }, { status: 400 });
  try { return NextResponse.json(await chatTurn(text, 'Panel')); }
  catch { return NextResponse.json({ reply: 'Ups, algo ha fallado. Inténtalo otra vez.' }, { status: 500 }); }
}
