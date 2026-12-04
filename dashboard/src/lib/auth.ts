// Sesión firmada con HMAC-SHA256 (WebCrypto: funciona en Edge y Node).
const enc = new TextEncoder();
export const COOKIE = 'od_session';

async function hmac(data: string, secret: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
function safeEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export async function signSession(secret: string, days = 30) {
  const p = String(Date.now() + days * 864e5);
  return `${p}.${await hmac(p, secret)}`;
}
export async function verifySession(token: string | undefined, secret: string | undefined) {
  if (!token || !secret) return false;
  const [p, sig] = token.split('.');
  if (!p || !sig) return false;
  const exp = Number(p);
  if (!exp || exp < Date.now()) return false;
  return safeEq(sig, await hmac(p, secret));
}
