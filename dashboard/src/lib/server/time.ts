// En Vercel el servidor va en UTC: las fechas «de hoy» se calculan en hora de Madrid.
export const TZ = 'Europe/Madrid';
const p2 = (n: number) => String(n).padStart(2, '0');
export function partsIn(d: Date, tz = TZ) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
  const o: any = {}; f.formatToParts(d).forEach((x) => (o[x.type] = x.value));
  return { date: `${o.year}-${o.month}-${o.day}`, time: `${o.hour === '24' ? '00' : o.hour}:${o.minute}` };
}
export const todayTz = () => partsIn(new Date()).date;
export function addDaysIso(s: string, n: number) {
  const [y, m, d] = s.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, d + n));
  return `${x.getUTCFullYear()}-${p2(x.getUTCMonth() + 1)}-${p2(x.getUTCDate())}`;
}
export const weekdayEs = (s: string) => ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][new Date(s + 'T12:00:00Z').getUTCDay()];
export const fdateEs = (s: string) => new Date(s + 'T12:00:00Z').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' });
