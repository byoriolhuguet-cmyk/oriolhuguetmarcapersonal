import { NextRequest, NextResponse } from 'next/server';
import { chatTurn } from '@/lib/server/commands';
import { aiReady, aiTurn } from '@/lib/server/ai';
import { allow } from '@/lib/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { text, history } = await req.json().catch(() => ({}));
  if (typeof text !== 'string' || !text.trim() || text.length > 1000) return NextResponse.json({ error: 'text' }, { status: 400 });
  try {
    if (aiReady() && (await allow('ai', 120, 3600))) {
      try { return NextResponse.json({ ...(await aiTurn(text, Array.isArray(history) ? history : [])), ai: true }); }
      catch (e) { console.error('ai', e); }
    }
    return NextResponse.json(await chatTurn(text, 'Panel'));
  }
  catch { return NextResponse.json({ reply: 'Ups, algo ha fallado. Inténtalo otra vez.' }, { status: 500 }); }
}
