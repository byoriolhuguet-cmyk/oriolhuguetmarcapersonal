'use client';
import { useEffect, useState } from 'react';
import { BASE } from './store';

export type GEvent = { id: string; title: string; date: string; time: string; end: string; endDate: string; allDay: boolean; location: string; cal: string; color: string };
type Res = { events: GEvent[]; calendars: { id: string; name: string; color: string; ok: boolean; error?: string; count: number }[] };
const cache = new Map<string, { at: number; data: Res; p?: Promise<Res> }>();
const subs = new Set<() => void>();

async function get(from: string, to: string, force = false): Promise<Res> {
  const k = from + '|' + to; const c = cache.get(k);
  if (!force && c && (c.p || Date.now() - c.at < 60_000)) return c.p || c.data;
  const p = fetch(`${BASE}/api/calendar?from=${from}&to=${to}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { events: [], calendars: [] })).catch(() => ({ events: [], calendars: [] }));
  cache.set(k, { at: c?.at || 0, data: c?.data || { events: [], calendars: [] }, p });
  const data = await p; cache.set(k, { at: Date.now(), data }); subs.forEach((f) => f());
  return data;
}
/** Vuelve a leer Google Calendar (p. ej. tras conectar un calendario nuevo) */
export function refreshGcal() { cache.clear(); subs.forEach((f) => f()); }

/** Eventos de tus calendarios de Google entre dos fechas (YYYY-MM-DD) */
export function useGcal(from: string, to: string) {
  const k = from + '|' + to;
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1); subs.add(f); get(from, to).then(f);
    const vis = () => { if (document.visibilityState === 'visible') get(from, to); };
    document.addEventListener('visibilitychange', vis);
    return () => { subs.delete(f); document.removeEventListener('visibilitychange', vis); };
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!cache.get(k)) get(from, to); });
  const c = cache.get(k);
  return { events: c?.data.events || [], calendars: c?.data.calendars || [], loading: !c || (!!c.p && !c.at) };
}
