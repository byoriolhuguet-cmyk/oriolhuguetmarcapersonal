// Informe del día: agenda (Google + panel), tareas, hábitos, fechas y cobros próximos, y el mes en dinero.
import { readKey } from './data';
import { eventsBetween } from './gcal';
import { todayTz, addDaysIso, weekdayEs, fdateEs } from './time';

const eur = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n || 0);
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const esc = (s: string) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export async function buildReport(date = todayTz()) {
  const [items, todo, habits, dates, subs, tx, focus] = await Promise.all([
    readKey<any[]>('plan:items', []), readKey<any[]>('plan:todo', []), readKey<any[]>('plan:habits', []),
    readKey<any[]>('rel:dates', []), readKey<any[]>('res:subs', []), readKey<any[]>('fin:tx', []), readKey<string>('home:focus:' + date, ''),
  ]);
  let g: Awaited<ReturnType<typeof eventsBetween>> = { events: [], calendars: [] };
  try { g = await eventsBetween(date, date); } catch {}
  const agenda = [
    ...g.events.map((e) => ({ time: e.allDay ? '' : e.time, title: e.title, where: e.location, src: 'Google' })),
    ...items.filter((i) => i.date === date).map((i) => ({ time: i.time || '', title: i.title, where: '', src: 'Panel' })),
  ].sort((a, b) => (a.time || '00:00').localeCompare(b.time || '00:00'));
  const pend = todo.filter((x) => x.status !== 'Hecho');
  const overdue = pend.filter((x) => x.due && x.due < date);
  const dueToday = pend.filter((x) => x.due === date);
  const y = date.slice(0, 4);
  const upcoming = [
    ...dates.filter((r) => r.date).map((r) => {
      let d = r.yearly ? `${y}-${r.date.slice(5)}` : r.date; if (r.yearly && d < date) d = `${Number(y) + 1}-${r.date.slice(5)}`;
      return { title: r.name, kind: r.kind || 'Fecha', date: d };
    }),
    ...subs.filter((s) => s.renewal && s.active !== false).map((s) => ({ title: s.name, kind: `Cobro ${eur(Number(s.cost))}`, date: s.renewal })),
  ].map((x) => ({ ...x, n: days(date, x.date) })).filter((x) => x.n >= 0 && x.n <= 7).sort((a, b) => a.n - b.n);
  const ym = date.slice(0, 7);
  const inc = tx.filter((x) => x.type === 'Ingreso' && x.date?.startsWith(ym)).reduce((s, x) => s + Number(x.amount || 0), 0);
  const exp = tx.filter((x) => x.type === 'Gasto' && x.date?.startsWith(ym)).reduce((s, x) => s + Number(x.amount || 0), 0);
  const yest = addDaysIso(date, -1);
  const hY = habits.length ? habits.filter((h) => (h.days || []).includes(yest)).length : 0;

  const title = `${weekdayEs(date)[0].toUpperCase() + weekdayEs(date).slice(1)}, ${fdateEs(date)}`;
  const L: string[] = [`*${title}*`];
  if (focus) L.push(`🎯 Foco: ${focus}`);
  L.push('', `*Agenda (${agenda.length})*`, ...(agenda.length ? agenda.map((a) => `• ${a.time || 'Todo el día'} · ${a.title}${a.where ? ` (${a.where})` : ''}`) : ['• Día libre']));
  L.push('', `*Tareas*`, `• ${pend.length} ${pend.length === 1 ? 'pendiente' : 'pendientes'}${dueToday.length ? ` · ${dueToday.length} para hoy` : ''}${overdue.length ? ` · ⚠️ ${overdue.length} vencidas` : ''}`,
    ...[...overdue, ...dueToday].slice(0, 6).map((x) => `  – ${x.task}${x.due < date ? ' (vencida)' : ''}`));
  if (habits.length) L.push('', `*Hábitos*`, `• Ayer: ${hY}/${habits.length} cumplidos`);
  if (upcoming.length) L.push('', `*Esta semana*`, ...upcoming.map((u) => `• ${u.n === 0 ? 'Hoy' : u.n === 1 ? 'Mañana' : `En ${u.n} días`}: ${u.title} (${u.kind})`));
  if (inc || exp) L.push('', `*Dinero del mes*`, `• Ingresos ${eur(inc)} · Gastos ${eur(exp)} · Balance ${eur(inc - exp)}`);
  const text = L.join('\n');

  const sec = (h: string, rows: string[]) => rows.length ? `<h3 style="font:700 15px system-ui;margin:22px 0 8px;color:#00215e">${h}</h3><ul style="margin:0;padding-left:18px;font:15px/1.6 system-ui;color:#1d2433">${rows.map((r) => `<li>${r}</li>`).join('')}</ul>` : '';
  const html = `<div style="max-width:560px;margin:auto;padding:24px;background:#fff">
<div style="background:linear-gradient(140deg,#0a2a78,#00215e);color:#fff;border-radius:18px;padding:22px 24px">
<div style="font:700 12px system-ui;letter-spacing:.12em;text-transform:uppercase;color:#ffc72c">Tu día</div>
<div style="font:800 26px system-ui;margin-top:6px">${esc(title)}</div>${focus ? `<div style="font:15px system-ui;margin-top:8px;color:#c9d3ea">🎯 ${esc(focus)}</div>` : ''}</div>
${sec(`Agenda (${agenda.length})`, agenda.length ? agenda.map((a) => `<b>${esc(a.time || 'Todo el día')}</b> · ${esc(a.title)}${a.where ? ` <span style="color:#667">(${esc(a.where)})</span>` : ''}`) : ['Día libre'])}
${sec('Tareas', [`${pend.length} ${pend.length === 1 ? 'pendiente' : 'pendientes'}${dueToday.length ? ` · ${dueToday.length} para hoy` : ''}${overdue.length ? ` · <b style="color:#b3321f">${overdue.length} vencidas</b>` : ''}`, ...[...overdue, ...dueToday].slice(0, 6).map((x) => esc(x.task))])}
${habits.length ? sec('Hábitos', [`Ayer: ${hY}/${habits.length} cumplidos`]) : ''}
${sec('Esta semana', upcoming.map((u) => `<b>${u.n === 0 ? 'Hoy' : u.n === 1 ? 'Mañana' : `En ${u.n} días`}</b>: ${esc(u.title)} (${esc(u.kind)})`))}
${inc || exp ? sec('Dinero del mes', [`Ingresos ${eur(inc)} · Gastos ${eur(exp)} · Balance <b>${eur(inc - exp)}</b>`]) : ''}
<p style="margin-top:26px"><a href="https://www.oriolhuguet.com/dashboard/home" style="display:inline-block;background:#00215e;color:#fff;text-decoration:none;font:700 14px system-ui;padding:12px 18px;border-radius:12px">Abrir mi panel</a></p></div>`;
  return { date, title, text, html, subject: `Tu día · ${title}` };
}
