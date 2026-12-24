// Lectura/escritura de las mismas claves que usa el panel, desde el servidor
// (WhatsApp, informe diario). Formato guardado: { v, t }.
import { getRaw, setRaw } from '@/lib/storage';

export async function readKey<T>(key: string, def: T): Promise<T> {
  const raw = await getRaw(key);
  if (!raw) return def;
  try { const o = JSON.parse(raw); return (o.v ?? def) as T; } catch { return def; }
}
export async function writeKey(key: string, value: unknown) {
  await setRaw(key, JSON.stringify({ v: value, t: Date.now() }));
}
export async function updateKey<T>(key: string, def: T, fn: (cur: T) => T) {
  const next = fn(await readKey(key, def));
  await writeKey(key, next);
  return next;
}
export const sid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
