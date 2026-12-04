'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export const BASE = '/dashboard';
type Entry = { value: any; t: number; loaded: boolean; listeners: Set<() => void>; timer: any; loading?: Promise<void>; dirty: boolean };
const cache = new Map<string, Entry>();
const status = { backend: '', saving: false, error: false };
const statusListeners = new Set<() => void>();
const emitStatus = () => statusListeners.forEach((f) => f());

function ent(key: string): Entry {
  let e = cache.get(key);
  if (!e) { e = { value: undefined, t: 0, loaded: false, listeners: new Set(), timer: null, dirty: false }; cache.set(key, e); }
  return e;
}
const emit = (e: Entry) => e.listeners.forEach((f) => f());
const url = (key: string) => `${BASE}/api/data/${encodeURIComponent(key)}`;

async function push(key: string, keepalive = false) {
  const e = ent(key);
  e.dirty = false; status.saving = true; emitStatus();
  try {
    const r = await fetch(url(key), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ value: e.value, t: e.t }), keepalive });
    if (r.status === 401) { location.href = BASE + '/login'; return; }
    if (!r.ok) throw new Error('save');
    status.error = false;
  } catch { status.error = true; e.dirty = true; }
  status.saving = false; emitStatus();
}
function persist(key: string) {
  const e = ent(key);
  try { localStorage.setItem('dash:' + key, JSON.stringify({ v: e.value, t: e.t })); } catch {}
  clearTimeout(e.timer); e.dirty = true;
  e.timer = setTimeout(() => push(key), 600);
}
function load(key: string) {
  const e = ent(key);
  if (e.loading) return e.loading;
  e.loading = (async () => {
    let local: { v: any; t: number } | null = null;
    try { const raw = localStorage.getItem('dash:' + key); if (raw) local = JSON.parse(raw); } catch {}
    try {
      const r = await fetch(url(key), { cache: 'no-store' });
      if (r.status === 401) { location.href = BASE + '/login'; return; }
      const j = await r.json();
      status.backend = j.backend; emitStatus();
      const edited = e.value !== undefined && e.t > (j.t || 0);
      if (!edited) {
        if (j.value !== null && j.value !== undefined && (!local || j.t >= local.t)) { e.value = j.value; e.t = j.t; }
        else if (local) { e.value = local.v; e.t = local.t; if (j.backend === 'redis') push(key); }
      }
    } catch {
      if (local && e.value === undefined) { e.value = local.v; e.t = local.t; }
    }
    e.loaded = true; emit(e);
  })();
  return e.loading;
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => cache.forEach((e, k) => { if (e.dirty) push(k, true); }));
}

export function useStore<T>(key: string, initial: T): [T, (u: T | ((p: T) => T)) => void, boolean] {
  const e = ent(key);
  const [, force] = useState(0);
  const init = useRef(initial); init.current = initial;
  useEffect(() => {
    const l = () => force((n) => n + 1);
    e.listeners.add(l); load(key); if (e.loaded) l();
    return () => { e.listeners.delete(l); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const value = (e.value === undefined ? initial : e.value) as T;
  const set = useCallback((u: T | ((p: T) => T)) => {
    const en = ent(key);
    const cur = (en.value === undefined ? init.current : en.value) as T;
    en.value = typeof u === 'function' ? (u as (p: T) => T)(cur) : u;
    en.t = Date.now(); persist(key); emit(en);
  }, [key]);
  return [value, set, e.loaded];
}

export function useSync() {
  const [, force] = useState(0);
  useEffect(() => { const l = () => force((n) => n + 1); statusListeners.add(l); return () => { statusListeners.delete(l); }; }, []);
  return { ...status };
}
