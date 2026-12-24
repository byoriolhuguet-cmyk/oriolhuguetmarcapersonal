import { NextRequest, NextResponse } from 'next/server';
import { buildReport } from '@/lib/server/report';
import { emailReady, waReady, sendEmail, sendWhatsApp } from '@/lib/server/notify';
import { readKey, writeKey } from '@/lib/server/data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Lo llama Vercel Cron cada mañana (ver vercel.json). Vercel envía «Authorization: Bearer CRON_SECRET».
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const prefs = await readKey<{ email?: boolean; whatsapp?: boolean }>('conn:report', { email: true, whatsapp: true });
  const r = await buildReport();
  const res: Record<string, string> = {};
  if (prefs.email !== false && emailReady()) { try { await sendEmail(r.subject, r.html, r.text); res.email = 'ok'; } catch (e: any) { res.email = e.message; } }
  if (prefs.whatsapp !== false && waReady()) { try { await sendWhatsApp(r.text); res.whatsapp = 'ok'; } catch (e: any) { res.whatsapp = e.message; } }
  await writeKey('conn:lastreport', { at: Date.now(), date: r.date, res });
  return NextResponse.json({ ok: true, res });
}
