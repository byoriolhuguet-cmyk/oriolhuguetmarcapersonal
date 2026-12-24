import { NextRequest, NextResponse } from 'next/server';
import { buildReport } from '@/lib/server/report';
import { sendEmail, sendWhatsApp } from '@/lib/server/notify';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET: vista previa del informe de hoy. POST {via:'email'|'whatsapp'}: enviarlo ahora (prueba).
export async function GET() { return NextResponse.json(await buildReport()); }
export async function POST(req: NextRequest) {
  const { via } = await req.json().catch(() => ({}));
  const r = await buildReport();
  try {
    if (via === 'email') await sendEmail(r.subject, r.html, r.text);
    else if (via === 'whatsapp') await sendWhatsApp(r.text);
    else return NextResponse.json({ error: 'via' }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e?.message || 'Error' }, { status: 502 }); }
}
