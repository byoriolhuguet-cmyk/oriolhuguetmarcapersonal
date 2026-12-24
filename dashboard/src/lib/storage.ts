// Almacenamiento: Upstash Redis (Vercel Marketplace) por REST. Sin credenciales -> memoria (solo desarrollo).
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
export const backend: 'redis' | 'memory' = URL_ && TOKEN ? 'redis' : 'memory';
const g = globalThis as any;
const mem: Map<string, string> = (g.__dash_mem ??= new Map());
const memRate: Map<string, { n: number; exp: number }> = (g.__dash_rate ??= new Map());

async function cmd(args: (string | number)[]) {
  const r = await fetch(URL_!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
    cache: 'no-store',
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
const K = (k: string) => `oh:${k}`;

export async function getRaw(key: string): Promise<string | null> {
  if (backend === 'redis') return (await cmd(['GET', K(key)])) ?? null;
  return mem.get(K(key)) ?? null;
}
export async function setRaw(key: string, val: string) {
  if (backend === 'redis') await cmd(['SET', K(key), val]);
  else mem.set(K(key), val);
}
/** Limita intentos: devuelve true si se permite. */
export async function allow(id: string, max: number, windowSec: number) {
  const key = K(`rl:${id}`);
  if (backend === 'redis') {
    const n = Number(await cmd(['INCR', key]));
    if (n === 1) await cmd(['EXPIRE', key, windowSec]);
    return n <= max;
  }
  const now = Date.now();
  const cur = memRate.get(key);
  if (!cur || cur.exp < now) { memRate.set(key, { n: 1, exp: now + windowSec * 1000 }); return true; }
  cur.n++;
  return cur.n <= max;
}
export async function clearLimit(id: string) {
  const key = K(`rl:${id}`);
  if (backend === 'redis') await cmd(['DEL', key]); else memRate.delete(key);
}
/** Varias claves de una vez */
export async function getMany(keys: string[]): Promise<(string | null)[]> {
  if (!keys.length) return [];
  if (backend === 'redis') return (await cmd(['MGET', ...keys.map(K)])) as (string | null)[];
  return keys.map((k) => mem.get(K(k)) ?? null);
}
