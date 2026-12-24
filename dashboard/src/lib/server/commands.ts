// Órdenes en lenguaje natural (por WhatsApp o desde el panel) que escriben en tus listas.
//   gasto 12,50 comida cena con Marta · ingreso 2000 nómina · tarea llamar al club mañana
//   evento mañana 18:30 reunión Recomed · nota … · idea … · hábito leer · peso 78,4 · entreno fuerza 45
//   hoy · mañana · semana · tareas · ayuda
import { readKey, updateKey, sid } from './data';
import { todayTz, addDaysIso, weekdayEs, fdateEs } from './time';
import { eventsBetween } from './gcal';
import { searchAll, Hit } from './search';

const CATS = ['Nómina', 'Negocio', 'Freelance', 'Inversiones', 'Vivienda', 'Comida', 'Transporte', 'Ocio', 'Salud', 'Formación', 'Suscripciones', 'Ropa', 'Viajes', 'Otros'];
const HINT: [RegExp, string][] = [
  [/cafe|desayuno|almuerzo|super|mercadona|lidl|aldi|carrefour|bonpreu|compra|fruta|pan\b/, 'Comida'], [/gasolin|uber|cabify|taxi|metro|bus|renfe|parking|peaje|tren/, 'Transporte'],
  [/alquiler|luz|agua|internet|fibra|hipoteca|comunidad/, 'Vivienda'], [/netflix|spotify|hbo|disney|icloud|chatgpt|claude|suscrip/, 'Suscripciones'],
  [/cena|comida fuera|restaurante|bar\b|copas|cine|concierto|entrada|partido/, 'Ocio'], [/farmacia|medic|dentista|fisio|gimnasio|gym/, 'Salud'],
  [/curso|libro|master|universidad|matricula/, 'Formación'], [/ropa|zapat|zara|nike|adidas/, 'Ropa'], [/vuelo|hotel|airbnb|viaje/, 'Viajes'],
  [/nomina|sueldo/, 'Nómina'], [/factura|cliente|freelance/, 'Freelance'],
];
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const WD = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const eur = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(n);
const pretty = (d: string, t: string) => (d === t ? 'hoy' : d === addDaysIso(t, 1) ? 'mañana' : `el ${weekdayEs(d)} ${fdateEs(d)}`);

/** Saca una fecha y una hora del texto y devuelve el resto */
export function takeWhen(text: string, t = todayTz()) {
  let s = ` ${text} `; let date = ''; let time = '';
  const tm = s.match(/\s(?:a las\s)?(\d{1,2})(?::|\.|h)(\d{2})?h?\s/i);
  if (tm && Number(tm[1]) < 24) { time = `${tm[1].padStart(2, '0')}:${tm[2] || '00'}`; s = s.replace(tm[0], ' '); }
  const n = norm(s);
  const rel: [RegExp, number][] = [[/\spasado manana\s/, 2], [/\smanana\s/, 1], [/\shoy\s/, 0]];
  for (const [re, k] of rel) { const m = n.match(re); if (m) { date = addDaysIso(t, k); s = s.slice(0, m.index) + ' ' + s.slice(m.index! + m[0].length); break; } }
  if (!date) { const m = norm(s).match(/\s(?:el\s)?(domingo|lunes|martes|miercoles|jueves|viernes|sabado)\s/);
    if (m) { const cur = new Date(t + 'T12:00:00Z').getUTCDay(); let k = (WD.indexOf(m[1]) - cur + 7) % 7; if (k === 0) k = 7; date = addDaysIso(t, k); s = s.slice(0, m.index) + ' ' + s.slice(m.index! + m[0].length); } }
  if (!date) { const m = s.match(/\s(?:el\s)?(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\s/);
    if (m) { let y = m[3] ? Number(m[3]) : Number(t.slice(0, 4)); if (y < 100) y += 2000; const d = `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; date = !m[3] && d < t ? `${y + 1}${d.slice(4)}` : d; s = s.replace(m[0], ' '); } }
  return { date, time, rest: s.replace(/\s+/g, ' ').trim() };
}
const num = (s: string) => Number(s.replace(/\./g, '').replace(',', '.'));

export const HELP = [
  '*Puedes escribirme:*',
  '• gasto 12,50 comida cena con Marta', '• ingreso 2000 nómina',
  '• tarea llamar al club mañana', '• evento viernes 18:30 reunión Recomed',
  '• nota … / idea …', '• hábito leer (lo marca como hecho hoy)', '• peso 78,4 · entreno fuerza 45',
  '• qué tengo el viernes · hoy · semana · tareas',
  '• cuánto he gastado este mes · próximos cumpleaños',
  '• busca Recomed · he hecho enviar factura',
  'Si escribes otra cosa, la busco en todo tu panel.',
].join('\n');

async function dayText(d: string, t: string) {
  const [items, todo] = await Promise.all([readKey<any[]>('plan:items', []), readKey<any[]>('plan:todo', [])]);
  let g: any[] = []; try { g = (await eventsBetween(d, d)).events; } catch {}
  const ag = [...g.map((e) => ({ time: e.allDay ? '' : e.time, title: e.title })), ...items.filter((i) => i.date === d).map((i) => ({ time: i.time || '', title: i.title }))].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  const due = todo.filter((x) => x.status !== 'Hecho' && x.due && (d === t ? x.due <= d : x.due === d));
  return [`*${pretty(d, t)[0].toUpperCase() + pretty(d, t).slice(1)}*`, ...(ag.length ? ag.map((a) => `• ${a.time || 'Todo el día'} · ${a.title}`) : ['• Nada en la agenda']),
    ...(due.length ? ['', '*Tareas*', ...due.slice(0, 8).map((x) => `• ${x.task}${x.due < d ? ' (vencida)' : ''}`)] : [])].join('\n');
}

async function baseCommand(raw: string, source: string): Promise<string | null> {
  const text = raw.trim(); if (!text) return HELP;
  const t = todayTz();
  const [w0, ...restW] = text.split(/\s+/); const cmd = norm(w0).replace(/[:.,]$/, ''); const rest = restW.join(' ').trim();

  if (['ayuda', 'help', 'menu', '?'].includes(cmd)) return HELP;
  if (cmd === 'hoy' && !rest) return dayText(t, t);
  if (cmd === 'manana' && !rest) return dayText(addDaysIso(t, 1), t);
  if (cmd === 'semana' && !rest) {
    const out: string[] = []; for (let i = 0; i < 7; i++) out.push(await dayText(addDaysIso(t, i), t));
    return out.join('\n\n');
  }
  if (cmd === 'tareas' && !rest) {
    const p = (await readKey<any[]>('plan:todo', [])).filter((x) => x.status !== 'Hecho').sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
    return p.length ? ['*Tareas pendientes*', ...p.slice(0, 15).map((x) => `• ${x.task}${x.due ? ` · ${x.due < t ? 'vencida' : pretty(x.due, t)}` : ''}`)].join('\n') : 'No tienes tareas pendientes 🎉';
  }
  if (['gasto', 'gaste', 'pague', 'ingreso', 'cobre', 'cobro'].includes(cmd)) {
    const m = rest.match(/^(\d+(?:[.,]\d{1,2})?)\s*(?:€|eur|euros)?\s*(.*)$/i);
    if (!m) return 'No he visto el importe. Ejemplo: «gasto 12,50 comida cena»';
    const amount = num(m[1]); const type = ['ingreso', 'cobre', 'cobro'].includes(cmd) ? 'Ingreso' : 'Gasto';
    let note = m[2].trim(); const { date, rest: note2 } = takeWhen(note, t); note = note2;
    const first = norm(note.split(' ')[0] || '');
    let category = CATS.find((c) => norm(c) === first) || '';
    if (category) note = note.split(' ').slice(1).join(' ');
    else category = HINT.find(([re]) => re.test(norm(note)))?.[1] || (type === 'Ingreso' ? 'Negocio' : 'Otros');
    await updateKey<any[]>('fin:tx', [], (a) => [{ id: sid(), _c: Date.now(), date: date || t, type, category, amount, note: note || category, src: source }, ...a]);
    return `✅ ${type} de ${eur(amount)} apuntado en *${category}*${note ? ` («${note}»)` : ''}${date && date !== t ? `, ${pretty(date, t)}` : ''}.`;
  }
  if (['tarea', 'todo', 'pendiente', 'recordar', 'recuerdame'].includes(cmd)) {
    if (!rest) return 'Escribe la tarea. Ejemplo: «tarea enviar factura el viernes»';
    const { date, rest: task } = takeWhen(rest, t);
    await updateKey<any[]>('plan:todo', [], (a) => [{ id: sid(), _c: Date.now(), task, status: 'Por hacer', priority: 'Media', due: date, area: '', notes: `Desde ${source}` }, ...a]);
    return `✅ Tarea añadida: «${task}»${date ? `, para ${pretty(date, t)}` : ''}.`;
  }
  if (['evento', 'cita', 'reunion', 'quedada'].includes(cmd)) {
    const { date, time, rest: title } = takeWhen(rest, t);
    if (!title) return 'Ejemplo: «evento mañana 18:30 reunión con Recomed»';
    await updateKey<any[]>('plan:items', [], (a) => [...a, { id: sid(), title: cmd === 'evento' ? title : `${w0[0].toUpperCase() + w0.slice(1)}: ${title}`, date: date || t, time }]);
    return `📅 Evento guardado: «${title}», ${pretty(date || t, t)}${time ? ` a las ${time}` : ''}.`;
  }
  if (['habito', 'hecho', 'hecha', 'completar', 'completada', 'terminado', 'terminada'].includes(cmd) || /^he (hecho|terminado|acabado)\s/.test(norm(text))) {
    const what = /^he (hecho|terminado|acabado)\s/.test(norm(text)) ? text.split(/\s+/).slice(2).join(' ') : rest;
    const hs = await readKey<any[]>('plan:habits', []);
    const h = what ? hs.find((x) => norm(x.name).includes(norm(what))) || hs.find((x) => norm(what).includes(norm(x.name))) : undefined;
    if (!h && cmd !== 'habito') {
      const todo = await readKey<any[]>('plan:todo', []);
      const tk = todo.find((x) => x.status !== 'Hecho' && norm(x.task).includes(norm(what))) || todo.find((x) => x.status !== 'Hecho' && norm(what).split(' ').filter((w) => w.length > 3).every((w) => norm(x.task).includes(w)));
      if (tk) { await updateKey<any[]>('plan:todo', [], (a) => a.map((x) => (x.id === tk.id ? { ...x, status: 'Hecho', doneAt: t } : x))); return `✅ Tarea completada: «${tk.task}». Una menos.`; }
      return `No encuentro ninguna tarea ni hábito pendiente que se parezca a «${what}».`;
    }
    if (!h) return hs.length ? `No encuentro ese hábito. Tienes: ${hs.map((x) => x.name).join(', ')}` : 'Aún no tienes hábitos. Créalos en Agenda → Hábitos.';
    await updateKey<any[]>('plan:habits', [], (a) => a.map((x) => (x.id === h.id ? { ...x, days: Array.from(new Set([...(x.days || []), t])) } : x)));
    return `🔥 «${h.name}» marcado como hecho hoy.`;
  }
  if (cmd === 'peso') {
    const v = num(rest.replace(/kg/i, '').trim()); if (!v) return 'Ejemplo: «peso 78,4»';
    await updateKey<any[]>('hf:measures', [], (a) => [{ id: sid(), _c: Date.now(), date: t, weight: v }, ...a]);
    return `⚖️ Peso de hoy: ${String(v).replace('.', ',')} kg.`;
  }
  if (['entreno', 'entrene', 'gym'].includes(cmd)) {
    const m = rest.match(/(\d{1,3})\s*(?:min|m)?\s*$/); const mins = m ? Number(m[1]) : '';
    const what = (m ? rest.slice(0, m.index) : rest).trim();
    const type = ['Fuerza', 'Cardio', 'Deporte', 'Movilidad'].find((x) => norm(what).startsWith(norm(x))) || 'Otro';
    await updateKey<any[]>('hf:workouts', [], (a) => [{ id: sid(), _c: Date.now(), date: t, type, focus: what || type, duration: mins }, ...a]);
    return `💪 Entreno apuntado: ${what || type}${mins ? `, ${mins} min` : ''}.`;
  }
  if (cmd === 'idea' || cmd === 'nota') {
    if (!rest) return 'Escribe la nota después de la palabra. Ejemplo: «idea charla de IA en el deporte»';
    await updateKey<any[]>('brain:notes', [], (a) => [{ id: sid(), title: rest.split('\n')[0].slice(0, 80), body: rest, tag: cmd === 'idea' ? 'Idea' : 'Bandeja', date: t, t: Date.now() }, ...a]);
    return `💡 Guardado en tu segundo cerebro.`;
  }
  return null;
}

export type Turn = { reply: string; results?: Hit[]; actions?: { label: string; text: string }[] };
const plural = (n: number, a: string, b: string) => `${n} ${n === 1 ? a : b}`;

/** Lo que entiende el chat del panel (y WhatsApp): órdenes, preguntas y búsquedas */
export async function chatTurn(raw: string, source = 'Panel'): Promise<Turn> {
  const text = raw.trim().replace(/[¿?¡!]+/g, ' ').trim(); if (!text) return { reply: HELP };
  const b = await baseCommand(text, source); if (b !== null) return { reply: b };
  const n = norm(text); const t = todayTz();

  // Buscar
  const sm = n.match(/^(?:busca(?:r|me)?|encuentra|donde (?:esta|estan|tengo|guarde)|buscame)\s+(.+)$/);
  if (sm) {
    const q = text.split(/\s+/).slice(n.startsWith('donde') ? 2 : 1).join(' ');
    const results = await searchAll(q, 20);
    return { reply: results.length ? `He encontrado ${plural(results.length, 'resultado', 'resultados')} con «${q}»:` : `No he encontrado nada con «${q}».`, results,
      actions: results.length ? undefined : [{ label: 'Guardarlo como nota', text: `nota ${q}` }] };
  }
  // Qué tengo (hoy, mañana, el viernes, el 31/12, esta semana)
  if (/^(que|q) (tengo|hay|hago)\b|^agenda\b|^planes\b/.test(n)) {
    if (/semana/.test(n)) { const out: string[] = []; for (let i = 0; i < 7; i++) out.push(await dayText(addDaysIso(t, i), t)); return { reply: out.join('\n\n') }; }
    const { date } = takeWhen(text.split(/\s+/).slice(2).join(' '), t);
    return { reply: await dayText(date || t, t) };
  }
  // Cuánto he gastado / ingresado
  const cm = n.match(/^cuanto (?:he |hemos )?(gastado|gasto|ingresado|cobrado|ganado)(.*)$/) || n.match(/^(gastos|ingresos)(.*)$/);
  if (cm) {
    const inc = /ingres|cobr|gan/.test(cm[1]); const tail = cm[2] || '';
    const tx = await readKey<any[]>('fin:tx', []);
    let from = t.slice(0, 8) + '01', label = 'este mes';
    if (/hoy/.test(tail)) { from = t; label = 'hoy'; } else if (/semana/.test(tail)) { from = addDaysIso(t, -6); label = 'en los últimos 7 días'; }
    else if (/ano|año/.test(tail)) { from = t.slice(0, 5) + '01-01'; label = 'este año'; } else if (/mes pasado/.test(tail)) { const d = new Date(t + 'T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() - 1); from = d.toISOString().slice(0, 8) + '01'; label = 'el mes pasado'; }
    const to = label === 'el mes pasado' ? addDaysIso(t.slice(0, 8) + '01', -1) : t;
    const catW = tail.match(/\ben\s+(\w+)/); const cat = catW ? CATS.find((c) => norm(c).startsWith(catW[1].slice(0, 4))) : undefined;
    const rows = tx.filter((x) => x.type === (inc ? 'Ingreso' : 'Gasto') && x.date >= from && x.date <= to && (!cat || x.category === cat));
    const total = rows.reduce((s, x) => s + Number(x.amount || 0), 0);
    const by: Record<string, number> = {}; rows.forEach((x) => (by[x.category || 'Otros'] = (by[x.category || 'Otros'] || 0) + Number(x.amount || 0)));
    const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return { reply: [`${inc ? 'Has ingresado' : 'Has gastado'} *${eur(total)}* ${label}${cat ? ` en ${cat}` : ''} (${plural(rows.length, 'movimiento', 'movimientos')}).`, ...(!cat && top.length > 1 ? top.map(([c, v]) => `• ${c}: ${eur(v)}`) : [])].join('\n') };
  }
  // Cumpleaños y fechas
  if (/cumple|aniversario|fechas importantes|proximas fechas/.test(n)) {
    const ds = await readKey<any[]>('rel:dates', []); const y = Number(t.slice(0, 4));
    const up = ds.filter((r) => r.date).map((r) => { let d = r.yearly ? `${y}-${r.date.slice(5)}` : r.date; if (r.yearly && d < t) d = `${y + 1}-${r.date.slice(5)}`; return { ...r, next: d, n: Math.round((Date.parse(d) - Date.parse(t)) / 864e5) }; })
      .filter((r) => r.n >= 0 && (!/cumple/.test(n) || /cumple/i.test(r.kind || r.name))).sort((a, b) => a.n - b.n).slice(0, 8);
    return { reply: up.length ? ['*Próximas fechas*', ...up.map((r) => `• ${r.n === 0 ? 'Hoy' : r.n === 1 ? 'Mañana' : `En ${r.n} días`} (${fdateEs(r.next)}): ${r.name}`)].join('\n') : 'No tienes fechas guardadas. Añádelas en Relaciones → Fechas importantes o escribe «evento 12/05 cumpleaños de …».' };
  }
  // Lo demás: buscar primero
  const results = await searchAll(text, 12);
  if (source === 'WhatsApp' && !results.length) {
    await updateKey<any[]>('brain:notes', [], (a) => [{ id: sid(), title: text.split('\n')[0].slice(0, 80), body: text, tag: 'Bandeja', date: t, t: Date.now() }, ...a]);
    return { reply: '📝 Guardado como nota en tu bandeja. (Escribe «ayuda» para ver lo que puedo hacer).' };
  }
  return {
    reply: results.length ? `He encontrado ${plural(results.length, 'cosa', 'cosas')} con «${text}». ¿O quieres guardarlo?` : `No he encontrado nada con «${text}». ¿Lo guardo?`,
    results, actions: [{ label: 'Guardar como nota', text: `nota ${text}` }, { label: 'Crear tarea', text: `tarea ${text}` }, { label: 'Es un gasto', text: `gasto ${text}` }].filter((a) => a.label !== 'Es un gasto' || /\d/.test(text)),
  };
}

export async function runCommand(raw: string, source = 'WhatsApp'): Promise<string> {
  const r = await chatTurn(raw, source);
  if (!r.results?.length) return r.reply;
  return [r.reply.replace(' ¿O quieres guardarlo?', ''), ...r.results.slice(0, 8).map((h) => `• ${h.kind}: ${h.title}${h.sub ? ` (${h.sub})` : ''}`)].join('\n');
}
