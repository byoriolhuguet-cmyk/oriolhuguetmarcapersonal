export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const startOfWeek = (s: string) => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 864e5);
export const eur = (n: number, dec = 0) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: dec, minimumFractionDigits: dec }).format(Number(n) || 0);
export const num = (n: number, dec = 0) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: dec }).format(Number(n) || 0);
export const fdate = (s?: string) => (s ? parse(s).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : '');
export const fdateY = (s?: string) => (s ? parse(s).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: '2-digit' }) : '');
export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export const WEEKDAYS_LONG = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const sum = (a: any[]) => a.reduce((x, y) => x + (Number(y) || 0), 0);
export const monthOf = (s: string) => s.slice(0, 7);
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const safeUrl = (u?: string) => { if (!u) return ''; const t = u.trim(); return /^https?:\/\//i.test(t) ? t : /^[\w-]+\.[\w.-]+/.test(t) ? 'https://' + t : ''; };
export function gcalLink(title: string, date: string, time?: string, notes?: string) {
  const d = date.replace(/-/g, '');
  let dates = `${d}/${addDays(date, 1).replace(/-/g, '')}`;
  if (time) {
    const [h, m] = time.split(':').map(Number);
    const end = new Date(parse(date).getTime()); end.setHours(h + 1, m || 0);
    dates = `${d}T${pad(h)}${pad(m || 0)}00/${iso(end).replace(/-/g, '')}T${pad(end.getHours())}${pad(end.getMinutes())}00`;
  }
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dates}&details=${encodeURIComponent(notes || '')}&ctz=Europe%2FMadrid`;
}
/** "9:30 Reunión" -> {time:'09:30', title:'Reunión'} */
export function parseQuick(s: string) {
  const m = s.match(/^\s*(\d{1,2})[:.h](\d{2})\s+(.*)$/);
  if (m) return { time: `${pad(Number(m[1]))}:${m[2]}`, title: m[3].trim() };
  return { time: '', title: s.trim() };
}
/** Próxima fecha de una fecha anual (cumpleaños, etc.) y días que faltan */
export function nextAnnual(dateStr: string) {
  const t = today(); const d = parse(dateStr); const y = parse(t).getFullYear();
  let n = new Date(y, d.getMonth(), d.getDate());
  if (iso(n) < t) n = new Date(y + 1, d.getMonth(), d.getDate());
  return { date: iso(n), days: daysBetween(t, iso(n)) };
}
