// Envíos salientes: email (Gmail con contraseña de aplicación) y WhatsApp (Cloud API de Meta).
import nodemailer from 'nodemailer';

export const emailReady = () => !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
export const waReady = () => !!(process.env.WA_TOKEN && process.env.WA_PHONE_ID && process.env.WA_TO);

export async function sendEmail(subject: string, html: string, text: string) {
  if (!emailReady()) throw new Error('Falta configurar GMAIL_USER y GMAIL_APP_PASSWORD');
  const tr = nodemailer.createTransport({ service: 'gmail', auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
  await tr.sendMail({ from: `Panel Oriol <${process.env.GMAIL_USER}>`, to: process.env.REPORT_TO || process.env.GMAIL_USER, subject, html, text });
}

async function wa(body: object) {
  const r = await fetch(`https://graph.facebook.com/v21.0/${process.env.WA_PHONE_ID}/messages`, {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.WA_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', ...body }), signal: AbortSignal.timeout(12_000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e: any = new Error(j?.error?.message || `WhatsApp respondió ${r.status}`); e.code = j?.error?.code; throw e; }
  return j;
}
/** Texto libre (WhatsApp solo lo permite si le escribiste en las últimas 24 h). Si no, usa la plantilla aprobada WA_TEMPLATE. */
export async function sendWhatsApp(text: string, to = process.env.WA_TO!) {
  if (!waReady()) throw new Error('Falta configurar WhatsApp (WA_TOKEN, WA_PHONE_ID, WA_TO)');
  try { return await wa({ to, type: 'text', text: { body: text.slice(0, 4000), preview_url: false } }); }
  catch (e: any) {
    if (e.code === 131047 && process.env.WA_TEMPLATE) {
      return wa({ to, type: 'template', template: { name: process.env.WA_TEMPLATE, language: { code: process.env.WA_TEMPLATE_LANG || 'es' } } });
    }
    throw e;
  }
}
