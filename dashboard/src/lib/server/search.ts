// Búsqueda en todas tus listas (y en Google Calendar). Devuelve resultados con enlace a su sitio.
import { getMany } from '@/lib/storage';
import { eventsBetween } from './gcal';
import { todayTz, addDaysIso } from './time';

export type Hit = { kind: string; title: string; sub: string; area: string; href: string; date?: string; score: number };
type Src = { key: string; kind: string; area: string; href: string | ((r: any) => string); title: (r: any) => string; sub?: (r: any) => string; date?: string };

const eur = (n: any) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(Number(n) || 0);
const f = (k: string) => (r: any) => String(r[k] ?? '');
const SRC: Src[] = [
  { key: 'plan:todo', kind: 'Tarea', area: 'planning', href: '/planning#todo', title: f('task'), sub: (r) => [r.status, r.due && `para ${r.due}`, r.area].filter(Boolean).join(' · '), date: 'due' },
  { key: 'plan:items', kind: 'Evento', area: 'planning', href: '/planning#day', title: f('title'), sub: (r) => [r.date, r.time].filter(Boolean).join(' · '), date: 'date' },
  { key: 'plan:routines', kind: 'Rutina', area: 'planning', href: '/planning#routines', title: f('name'), sub: f('moment') },
  { key: 'plan:habits', kind: 'Hábito', area: 'planning', href: '/planning#habits', title: f('name') },
  { key: 'projects:index', kind: 'Proyecto', area: 'projects', href: (r) => `/projects/view?id=${encodeURIComponent(r.id)}`, title: f('name'), sub: f('status') },
  { key: 'vis:annual', kind: 'Objetivo anual', area: 'vision', href: '/vision#ann', title: f('objective'), sub: (r) => `${r.progress || 0}% · ${r.status || ''}` },
  { key: 'vis:quarter', kind: 'Objetivo trimestral', area: 'vision', href: '/vision#q', title: f('objective'), sub: (r) => `${r.progress || 0}% · ${r.quarter || ''}` },
  { key: 'vis:horizon', kind: 'Meta', area: 'vision', href: '/vision#hor', title: f('goal'), sub: f('horizon') },
  { key: 'vis:results', kind: 'Resultado', area: 'vision', href: '/vision#res', title: f('metric'), sub: (r) => `${r.value ?? ''} · ${r.date || ''}`, date: 'date' },
  { key: 'vis:income', kind: 'Fuente de ingresos', area: 'vision', href: '/vision#inc', title: f('source'), sub: f('type') },
  { key: 'car:exp', kind: 'Experiencia', area: 'career', href: '/career#exp', title: (r) => [r.role, r.company].filter(Boolean).join(' · ') },
  { key: 'car:cv', kind: 'CV / portfolio', area: 'career', href: '/career#cv', title: f('name') },
  { key: 'car:skills', kind: 'Habilidad', area: 'career', href: '/career#skills', title: f('skill') },
  { key: 'car:net', kind: 'Contacto profesional', area: 'career', href: '/career#net', title: f('name'), sub: (r) => [r.company, r.role].filter(Boolean).join(' · ') },
  { key: 'car:opps', kind: 'Oportunidad', area: 'career', href: '/career#opp', title: f('title'), sub: (r) => [r.company, r.status].filter(Boolean).join(' · ') },
  { key: 'car:plan', kind: 'Plan de carrera', area: 'career', href: '/career#plan', title: f('milestone') },
  { key: 'edu:uni', kind: 'Universidad', area: 'education', href: '/education#uni', title: f('title'), sub: (r) => [r.subject, r.type, r.status].filter(Boolean).join(' · '), date: 'date' },
  { key: 'edu:courses', kind: 'Curso', area: 'education', href: '/education#courses', title: f('name'), sub: f('status') },
  { key: 'edu:books', kind: 'Libro', area: 'education', href: '/education#books', title: f('title'), sub: (r) => [r.author, r.status].filter(Boolean).join(' · ') },
  { key: 'edu:langs', kind: 'Idioma', area: 'education', href: '/education#lang', title: f('language'), sub: f('level') },
  { key: 'edu:extra', kind: 'Formación', area: 'education', href: '/education#extra', title: f('name') },
  { key: 'edu:res', kind: 'Recurso', area: 'education', href: '/education#res', title: f('name') },
  { key: 'hf:workouts', kind: 'Entreno', area: 'health', href: '/health#wk', title: (r) => r.focus || r.type, sub: (r) => [r.date, r.duration && `${r.duration} min`].filter(Boolean).join(' · '), date: 'date' },
  { key: 'hf:prs', kind: 'Marca personal', area: 'health', href: '/health#pr', title: f('exercise'), sub: (r) => `${r.value ?? r.weight ?? ''}` },
  { key: 'hf:nutrition', kind: 'Comida', area: 'health', href: '/health#nut', title: f('meal'), sub: f('date'), date: 'date' },
  { key: 'rel:people', kind: 'Persona', area: 'relationships', href: (r) => (r.category ? `/relationships#${encodeURIComponent(r.category)}` : '/relationships'), title: f('name'), sub: (r) => [r.category, r.phone, r.notes].filter(Boolean).join(' · ') },
  { key: 'rel:dates', kind: 'Fecha importante', area: 'relationships', href: '/relationships#dates', title: f('name'), sub: (r) => [r.kind, r.date].filter(Boolean).join(' · ') },
  { key: 'exp:places', kind: 'Lugar', area: 'experiences', href: '/experiences#all', title: f('name'), sub: (r) => [r.category, r.place, r.status].filter(Boolean).join(' · ') },
  { key: 'fin:tx', kind: 'Movimiento', area: 'finance', href: '/finance#tx', title: (r) => `${r.type === 'Ingreso' ? '+' : '−'}${eur(r.amount)} · ${r.note || r.category}`, sub: (r) => [r.category, r.date].filter(Boolean).join(' · '), date: 'date' },
  { key: 'fin:sav', kind: 'Ahorro', area: 'finance', href: '/finance#sav', title: f('name') },
  { key: 'fin:inv', kind: 'Inversión', area: 'finance', href: '/finance#inv', title: f('name') },
  { key: 'fin:assets', kind: 'Patrimonio', area: 'finance', href: '/finance#nw', title: f('name') },
  { key: 'fin:debts', kind: 'Deuda', area: 'finance', href: '/finance#debt', title: f('name') },
  { key: 'fin:goals', kind: 'Objetivo financiero', area: 'finance', href: '/finance#goals', title: f('goal') },
  { key: 'brain:notes', kind: 'Nota', area: 'brain', href: '/brain#notes', title: (r) => r.title || String(r.body || '').slice(0, 70), sub: (r) => [r.tag, r.date].filter(Boolean).join(' · '), date: 'date' },
  { key: 'brain:ideas', kind: 'Idea', area: 'brain', href: '/brain#ideas', title: (r) => r.idea || r.title, sub: f('status') },
  { key: 'brain:library', kind: 'Biblioteca', area: 'brain', href: '/brain#lib', title: f('title'), sub: (r) => [r.type, r.topic].filter(Boolean).join(' · ') },
  { key: 'brain:reflections', kind: 'Reflexión', area: 'brain', href: '/brain#refl', title: (r) => r.title || String(r.body || '').slice(0, 70) },
  { key: 'brain:articles', kind: 'Artículo', area: 'brain', href: '/brain#art', title: f('title') },
  { key: 'brain:resources', kind: 'Recurso', area: 'brain', href: '/brain#res', title: f('name') },
  { key: 'res:docs', kind: 'Documento', area: 'resources', href: '/resources#docs', title: f('name'), sub: (r) => [r.category, r.where].filter(Boolean).join(' · ') },
  { key: 'res:tramites', kind: 'Trámite', area: 'resources', href: '/resources#tram', title: f('name'), sub: f('status') },
  { key: 'res:ins', kind: 'Seguro', area: 'resources', href: '/resources#ins', title: f('name') },
  { key: 'res:subs', kind: 'Suscripción', area: 'resources', href: '/resources#subs', title: f('name'), sub: (r) => [r.cost && eur(r.cost), r.cycle].filter(Boolean).join(' · ') },
  { key: 'res:war', kind: 'Garantía', area: 'resources', href: '/resources#war', title: f('product') },
  { key: 'res:admin', kind: 'Info administrativa', area: 'resources', href: '/resources#adm', title: f('title') },
];
const TEXTS: [string, string, string, string][] = [
  ['vis:text:vision', 'Mi visión', 'vision', '/vision#vision'], ['vis:text:values', 'Valores y principios', 'vision', '/vision#vision'], ['vis:text:day', 'Mi día ideal', 'vision', '/vision#vision'],
  ['car:plan:text', 'Plan de carrera', 'career', '/career#plan'], ['edu:notes', 'Apuntes', 'education', '/education#notes'],
];

export const norm = (s: string) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const flat = (r: any): string => (r && typeof r === 'object' ? Object.entries(r).filter(([k]) => !['id', '_c', 't', 'lat', 'lng'].includes(k)).map(([, v]) => (typeof v === 'object' ? flat(v) : String(v))).join(' ') : String(r ?? ''));

export async function searchAll(q: string, limit = 40): Promise<Hit[]> {
  const words = norm(q).split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  const keys = [...SRC.map((s) => s.key), ...TEXTS.map((x) => x[0])];
  const raws = await getMany(keys);
  const val = (i: number) => { try { return JSON.parse(raws[i] || 'null')?.v; } catch { return null; } };
  const hits: Hit[] = [];
  const test = (title: string, all: string) => {
    const T = norm(title), A = norm(all);
    if (!words.every((w) => A.includes(w))) return 0;
    return words.reduce((s, w) => s + (T.startsWith(w) ? 4 : T.includes(w) ? 2 : 1), 0);
  };
  SRC.forEach((s, i) => {
    const rows = val(i); if (!Array.isArray(rows)) return;
    for (const r of rows) {
      const title = s.title(r) || ''; const sc = test(title, title + ' ' + flat(r)); if (!sc) continue;
      hits.push({ kind: s.kind, title: title || s.kind, sub: s.sub?.(r) || '', area: s.area, href: typeof s.href === 'function' ? s.href(r) : s.href, date: s.date ? r[s.date] : undefined, score: sc });
    }
  });
  TEXTS.forEach(([, label, area, href], j) => {
    const txt = val(SRC.length + j); if (typeof txt !== 'string') return;
    const A = norm(txt); if (!words.every((w) => A.includes(w))) return;
    const at = A.indexOf(words[0]); const snip = txt.slice(Math.max(0, at - 30), at + 70).replace(/\s+/g, ' ');
    hits.push({ kind: 'Texto', title: label, sub: `…${snip}…`, area, href, score: 1 });
  });
  // Tareas de cada proyecto
  const projects = (val(SRC.findIndex((s) => s.key === 'projects:index')) || []) as any[];
  if (projects.length) {
    const pr = await getMany(projects.map((p) => `proj:${p.id}:tasks`));
    pr.forEach((raw, i) => { let rows: any[] = []; try { rows = JSON.parse(raw || 'null')?.v || []; } catch {}
      for (const r of rows) { const title = r.task || r.title || ''; const sc = test(title, flat(r)); if (sc) hits.push({ kind: `Tarea de ${projects[i].name}`, title, sub: r.status || '', area: 'projects', href: `/projects/view?id=${encodeURIComponent(projects[i].id)}`, date: r.due, score: sc }); } });
  }
  // Google Calendar: 90 días atrás y 180 adelante
  try {
    const t = todayTz(); const { events } = await eventsBetween(addDaysIso(t, -90), addDaysIso(t, 180));
    for (const e of events) { const sc = test(e.title, `${e.title} ${e.location} ${e.cal}`); if (sc) hits.push({ kind: 'Google Calendar', title: e.title, sub: `${e.date}${e.allDay ? '' : ` · ${e.time}`}${e.location ? ` · ${e.location}` : ''}`, area: 'planning', href: '/planning#cal', date: e.date, score: sc + (e.date >= t ? 0.5 : 0) }); }
  } catch {}
  return hits.sort((a, b) => b.score - a.score || String(b.date || '').localeCompare(String(a.date || ''))).slice(0, limit);
}
