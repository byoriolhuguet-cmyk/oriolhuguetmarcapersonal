import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { runCommand } from '@/lib/server/commands';
import { sendWhatsApp } from '@/lib/server/notify';
import { allow } from '@/lib/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const digits = (s = '') => s.replace(/\D/g, '');

// Verificación del webhook (Meta llama con hub.challenge al configurarlo)
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  if (q.get('hub.mode') === 'subscribe' && process.env.WA_VERIFY_TOKEN && q.get('hub.verify_token') === process.env.WA_VERIFY_TOKEN)
    return new NextResponse(q.get('hub.challenge') || '', { status: 200 });
  return new NextResponse('forbidden', { status: 403 });
}

// Mensajes entrantes: solo se aceptan los de tu número (WA_TO) y firmados por Meta (WA_APP_SECRET)
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const secret = process.env.WA_APP_SECRET;
  if (!secret) return new NextResponse('not configured', { status: 503 });
  const sig = req.headers.get('x-hub-signature-256') || '';
  const want = 'sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex');
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return new NextResponse('bad signature', { status: 401 });
  let body: any; try { body = JSON.parse(raw); } catch { return NextResponse.json({ ok: true }); }
  const msgs = (body?.entry || []).flatMap((e: any) => (e.changes || []).flatMap((c: any) => c.value?.messages || []));
  for (const m of msgs) {
    if (digits(m.from) !== digits(process.env.WA_TO)) continue;
    if (!(await allow('wamsg:' + m.id, 1, 2 * 86400))) continue; // Meta reintenta: cada mensaje se procesa una vez
    if (!(await allow('wa', 60, 600))) break;
    const text = m.type === 'text' ? m.text?.body : m.type === 'button' ? m.button?.text : m.interactive?.button_reply?.title || '';
    let reply: string;
    try { reply = text ? await runCommand(text, 'WhatsApp') : 'De momento solo entiendo mensajes de texto. Escribe «ayuda».'; }
    catch { reply = 'Ups, no he podido guardarlo. Inténtalo de nuevo en un momento.'; }
    try { await sendWhatsApp(reply, m.from); } catch {}
  }
  return NextResponse.json({ ok: true });
}
