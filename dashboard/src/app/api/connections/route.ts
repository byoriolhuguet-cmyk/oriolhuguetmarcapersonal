import { NextRequest, NextResponse } from 'next/server';
import { calendars, eventsBetween, SECRET_KEY, CalSrc } from '@/lib/server/gcal';
import { readKey, writeKey, sid } from '@/lib/server/data';
import { emailReady, waReady } from '@/lib/server/notify';
import { runCommand } from '@/lib/server/commands';
import { todayTz, addDaysIso } from '@/lib/server/time';
import { backend } from '@/lib/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const mask = (u: string) => { try { const x = new URL(u.replace(/^webcal:/i, 'https:')); return `${x.host}/…${u.slice(-10)}`; } catch { return '…'; } };

export async function GET() {
  const t = todayTz();
  const cals = await calendars();
  const { calendars: st } = await eventsBetween(t, addDaysIso(t, 7));
  return NextResponse.json({
    backend,
    calendars: cals.map((c) => ({ id: c.id, name: c.name, color: c.color, url: mask(c.url), fromEnv: c.id.startsWith('env'), ...st.find((s) => s.id === c.id) })),
    email: { ready: emailReady(), to: process.env.REPORT_TO || process.env.GMAIL_USER || '' },
    whatsapp: { ready: waReady(), inbound: !!(process.env.WA_APP_SECRET && process.env.WA_VERIFY_TOKEN), to: process.env.WA_TO ? `+${process.env.WA_TO.replace(/\D/g, '').slice(0, 2)}•••${process.env.WA_TO.slice(-3)}` : '' },
    ai: { ready: !!process.env.ANTHROPIC_API_KEY },
    cron: { ready: !!process.env.CRON_SECRET, last: await readKey('conn:lastreport', null) },
  });
}

// Guarda la lista de calendarios. Un calendario existente sin url nueva conserva la suya.
export async function PUT(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const cur = await readKey<CalSrc[]>(SECRET_KEY, []);
  const list: CalSrc[] = (Array.isArray(body.calendars) ? body.calendars : []).slice(0, 12).map((c: any) => {
    const old = cur.find((x) => x.id === c.id);
    const url = String(c.url || '').trim() || old?.url || '';
    return { id: c.id && old ? c.id : sid(), name: String(c.name || 'Calendario').slice(0, 40), url, color: c.color };
  }).filter((c: CalSrc) => /^(https|webcal):\/\/[^\s]+$/i.test(c.url) || (backend === 'memory' && /^http:\/\/localhost[:/]/.test(c.url))); // http local solo en pruebas sin base de datos
  await writeKey(SECRET_KEY, list);
  return NextResponse.json({ ok: true, count: list.length });
}

// Prueba de órdenes: lo mismo que entiende WhatsApp, desde el panel
export async function POST(req: NextRequest) {
  const { text } = await req.json().catch(() => ({}));
  if (typeof text !== 'string' || !text.trim() || text.length > 1000) return NextResponse.json({ error: 'text' }, { status: 400 });
  return NextResponse.json({ reply: await runCommand(text, 'Panel') });
}
