// Google Calendar por la «dirección secreta en formato iCal» de cada calendario.
// Solo lectura, sin OAuth: el panel lee tus eventos (también los repetidos) cada pocos minutos.
import ICAL from 'ical.js';
import { readKey } from './data';
import { partsIn, addDaysIso } from './time';

export type CalSrc = { id: string; name: string; url: string; color?: string };
export type GEvent = { id: string; title: string; date: string; time: string; end: string; endDate: string; allDay: boolean; location: string; cal: string; color: string };
export const SECRET_KEY = 'secret:gcal';
const COLORS = ['#2563eb', '#7c3aed', '#059669', '#ea580c', '#db2777', '#0891b2'];

export async function calendars(): Promise<CalSrc[]> {
  const saved = await readKey<CalSrc[]>(SECRET_KEY, []);
  const env: CalSrc[] = (process.env.GCAL_ICS_URLS || '').split(/[\n,]+/).map((u) => u.trim()).filter(Boolean)
    .map((url, i) => ({ id: 'env' + i, name: i ? `Calendario ${i + 1}` : 'Google Calendar', url }));
  return [...env, ...saved].map((c, i) => ({ ...c, color: c.color || COLORS[i % COLORS.length] }));
}

const g = globalThis as any;
const cache: Map<string, { at: number; text: string }> = (g.__ics ??= new Map());
async function fetchIcs(url: string) {
  const c = cache.get(url);
  if (c && Date.now() - c.at < 5 * 60_000) return c.text;
  const u = url.replace(/^webcal:\/\//i, 'https://');
  const r = await fetch(u, { cache: 'no-store', headers: { 'User-Agent': 'oh-dashboard/1.0' }, signal: AbortSignal.timeout(12_000) });
  if (!r.ok) throw new Error(`Google respondió ${r.status}`);
  const text = await r.text();
  if (!text.includes('BEGIN:VCALENDAR')) throw new Error('El enlace no es un calendario iCal');
  cache.set(url, { at: Date.now(), text });
  return text;
}

function toLocal(t: ICAL.Time) {
  if (t.isDate) return { date: `${t.year}-${String(t.month).padStart(2, '0')}-${String(t.day).padStart(2, '0')}`, time: '' };
  return partsIn(t.toJSDate());
}

/** Eventos entre dos fechas (YYYY-MM-DD, ambas incluidas) de un calendario */
export function parseRange(text: string, from: string, to: string, cal: CalSrc): GEvent[] {
  const comp = new ICAL.Component(ICAL.parse(text));
  comp.getAllSubcomponents('vtimezone').forEach((tz) => { try { ICAL.TimezoneService.register(tz); } catch {} });
  const vevents = comp.getAllSubcomponents('vevent');
  // Excepciones de eventos repetidos (una ocurrencia movida o editada)
  const overrides = new Map<string, ICAL.Event>();
  vevents.forEach((v) => { if (v.hasProperty('recurrence-id')) { const e = new ICAL.Event(v); overrides.set(`${e.uid}|${e.recurrenceId!.toString()}`, e); } });
  const lo = Date.parse(from + 'T00:00:00Z') - 14 * 3600_000; const hi = Date.parse(addDaysIso(to, 1) + 'T00:00:00Z') + 14 * 3600_000;
  const out: GEvent[] = [];
  const push = (e: ICAL.Event, start: ICAL.Time, end: ICAL.Time | null, key: string) => {
    const s = toLocal(start); const en = end ? toLocal(end) : s;
    let endDate = en.date; if (start.isDate && end && endDate > s.date) endDate = addDaysIso(endDate, -1); // DTEND de todo el día es exclusivo
    if (endDate < from || s.date > to) return;
    if ((e.component.getFirstPropertyValue('status') as string || '').toUpperCase() === 'CANCELLED') return;
    out.push({ id: `${cal.id}:${key}`, title: e.summary || '(Sin título)', date: s.date, time: s.time, end: en.time, endDate, allDay: start.isDate, location: e.location || '', cal: cal.name, color: cal.color || COLORS[0] });
  };
  for (const v of vevents) {
    if (v.hasProperty('recurrence-id')) continue;
    const e = new ICAL.Event(v);
    if (!e.startDate) continue;
    if (!e.isRecurring()) { push(e, e.startDate, e.endDate, e.uid); continue; }
    const it = e.iterator(); let next: ICAL.Time | null; let n = 0;
    const dur = e.duration;
    while ((next = it.next()) && n++ < 2000) {
      const ms = next.toJSDate().getTime();
      if (ms > hi) break;
      const ov = overrides.get(`${e.uid}|${next.toString()}`);
      if (ov) { const t0 = ov.startDate.toJSDate().getTime(); if (t0 >= lo && t0 <= hi) push(ov, ov.startDate, ov.endDate, `${e.uid}:${next.toString()}`); continue; }
      if (ms < lo) continue;
      const end = next.clone(); end.addDuration(dur);
      push(e, next, end, `${e.uid}:${next.toString()}`);
    }
  }
  return out;
}

export async function eventsBetween(from: string, to: string) {
  const cals = await calendars();
  const status: { id: string; name: string; color: string; ok: boolean; error?: string; count: number }[] = [];
  const all: GEvent[] = [];
  await Promise.all(cals.map(async (c) => {
    try { const ev = parseRange(await fetchIcs(c.url), from, to, c); all.push(...ev); status.push({ id: c.id, name: c.name, color: c.color!, ok: true, count: ev.length }); }
    catch (e: any) { status.push({ id: c.id, name: c.name, color: c.color!, ok: false, error: e?.message || 'Error', count: 0 }); }
  }));
  all.sort((a, b) => (a.date + (a.allDay ? '' : a.time)).localeCompare(b.date + (b.allDay ? '' : b.time)));
  return { events: all, calendars: status };
}
