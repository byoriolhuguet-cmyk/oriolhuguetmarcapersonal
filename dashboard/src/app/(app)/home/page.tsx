'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import { today, addDays, parse, MONTHS, WEEKDAYS_LONG, cap, eur, sum, fdate, monthOf, uid, safeUrl, nextAnnual, daysBetween } from '@/lib/util';
import { PROJECT_SEED, APP_SEED } from '@/lib/seeds';
import { netWorth, monthTotals, Tx } from '@/lib/fin';
import { AREAS, ICONS, area } from '@/lib/areas';
import { Icon, AreaChip } from '@/components/Shell';
import { Progress, Modal, Btn } from '@/components/ui';
import { DayList, PItem } from '@/components/Planner';
import { useGcal, GEvent } from '@/lib/gcal';
import RecordList from '@/components/RecordList';

const FIN_CATS = ['Nómina', 'Negocio', 'Freelance', 'Inversiones', 'Vivienda', 'Comida', 'Transporte', 'Ocio', 'Salud', 'Formación', 'Suscripciones', 'Ropa', 'Viajes', 'Otros'];
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Anillo de progreso del día */
function Ring({ value, label, free }: { value: number; label: string; free?: boolean }) {
  if (value >= 1 && !free) return (
    <div className="ring full" role="img" aria-label="Día completo">
      <svg viewBox="0 0 100 100" width="112" height="112"><circle cx="50" cy="50" r="42" className="ring-fg" strokeDasharray="264 0" /></svg>
      <div><b className="ring-free"><Icon d={ICONS.check} size={30} stroke={2.6} /></b><span>¡Día completo!</span></div>
      <span className="confetti" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ['--k' as any]: i }} />)}</span>
    </div>
  );
  const r = 42, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, value));
  return (
    <div className="ring" role="img" aria-label={`${Math.round(v * 100)}% del día hecho`}>
      <svg viewBox="0 0 100 100" width="112" height="112"><circle cx="50" cy="50" r={r} className="ring-bg" /><circle cx="50" cy="50" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - v)} /></svg>
      <div>{free ? <><b className="ring-free"><Icon d={ICONS.sun} size={26} stroke={2} /></b><span>Día libre</span></> : <><b>{Math.round(v * 100)}%</b><span>{label}</span></>}</div>
    </div>
  );
}

/** Una línea viva por área: un dato si lo hay, o una invitación a empezar si no */
function useAreaLines() {
  const t = today(); const wk = addDays(t, -6);
  const [items] = useStore<PItem[]>('plan:items', []);
  const [q] = useStore<any[]>('vis:quarter', []); const [an] = useStore<any[]>('vis:annual', []);
  const [tx] = useStore<Tx[]>('fin:tx', []);
  const [workouts] = useStore<any[]>('hf:workouts', []);
  const [projects] = useStore<any[]>('projects:index', PROJECT_SEED);
  const [courses] = useStore<any[]>('edu:courses', []); const [books] = useStore<any[]>('edu:books', []);
  const [opps] = useStore<any[]>('car:opps', []);
  const [people] = useStore<any[]>('rel:people', []);
  const [places] = useStore<any[]>('exp:places', []);
  const [ideas] = useStore<any[]>('brain:ideas', []); const [notes] = useStore<any[]>('brain:notes', []);
  const [subs] = useStore<any[]>('res:subs', []);
  const goals = [...q, ...an].filter((g) => g.status === 'En marcha').length;
  const week = items.filter((i) => i.date >= t && i.date <= addDays(t, 6)).length;
  const mt = monthTotals(tx, monthOf(t)); const hasTx = tx.some((x) => x.date && monthOf(x.date) === monthOf(t));
  const w = workouts.filter((x) => x.date >= wk).length;
  const act = projects.filter((p) => p.status === 'Activo').length;
  const learn = courses.length + books.length;
  return {
    planning: week ? plural(week, 'evento esta semana', 'eventos esta semana') : 'Semana despejada',
    projects: act ? plural(act, 'proyecto activo', 'proyectos activos') : 'Crea tu primer proyecto',
    vision: goals ? plural(goals, 'objetivo en marcha', 'objetivos en marcha') : 'Define tu primer objetivo',
    career: opps.length ? plural(opps.length, 'oportunidad abierta', 'oportunidades') : 'Apunta una oportunidad',
    education: learn ? plural(learn, 'curso o libro', 'cursos y libros') : 'Añade lo que estás aprendiendo',
    health: w ? plural(w, 'entreno esta semana', 'entrenos esta semana') : 'Registra tu primer entreno',
    relationships: people.length ? plural(people.length, 'persona', 'personas') : 'Añade a tu gente',
    experiences: places.length ? plural(places.length, 'lugar en el mapa', 'lugares en el mapa') : 'Pon tu primer sitio en el mapa',
    finance: hasTx ? `Ahorro del mes: ${Math.round(mt.rate)}%` : 'Apunta tu primer gasto',
    brain: ideas.length + notes.length ? plural(ideas.length + notes.length, 'idea o nota', 'ideas y notas') : 'Guarda tu primera idea',
    connections: 'Calendar, WhatsApp e informe diario',
    resources: subs.length ? plural(subs.length, 'suscripción', 'suscripciones') : 'Ordena tus papeles',
  } as Record<string, string>;
}

function ProjectCard({ p, i }: { p: any; i: number }) {
  const [tasks] = useStore<any[]>(`proj:${p.id}:tasks`, []);
  const open = tasks.filter((t) => t.status !== 'Hecho'); const pct = tasks.length ? ((tasks.length - open.length) / tasks.length) * 100 : 0;
  const hues = ['#ea580c', '#2563eb', '#059669', '#7c3aed', '#db2777', '#0891b2'];
  return (
    <Link href={`/projects/view?id=${encodeURIComponent(p.id)}`} className="proj" style={{ ['--c' as any]: hues[i % hues.length] }}>
      <span className="proj-e">{p.emoji || p.name?.[0]}</span>
      <div className="proj-b"><b>{p.name}</b><span>{open.length ? plural(open.length, 'tarea abierta', 'tareas abiertas') : tasks.length ? 'Todo hecho' : 'Sin tareas todavía'}</span><Progress value={pct} /></div>
    </Link>
  );
}

function AppTile({ a }: { a: any }) {
  const [broken, setBroken] = useState(false);
  // si el icono falló antes de que React escuchara el error, se detecta al montar
  const ref = (el: HTMLImageElement | null) => { if (el && el.complete && !el.naturalWidth) setBroken(true); };
  const u = safeUrl(a.url); if (!u) return null;
  return (
    <a className="app" href={u} target="_blank" rel="noopener noreferrer">
      {broken ? <span className="app-l">{String(a.name || '?').slice(0, 1)}</span>
        // eslint-disable-next-line @next/next/no-img-element
        : <img ref={ref} alt="" src={`https://www.google.com/s2/favicons?domain=${new URL(u).hostname}&sz=64`} onError={() => setBroken(true)} />}
      <span>{a.name}</span>
    </a>
  );
}

type Quick = '' | 'task' | 'event' | 'money' | 'note';

/** Días seguidos cumpliendo un hábito (cuenta desde hoy, o desde ayer si hoy aún no está marcado) */
function streak(days: string[], t: string) {
  const set = new Set(days); let d = set.has(t) ? t : addDays(t, -1); let n = 0;
  while (set.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

/** Tira con los 7 días de la semana y cuántas cosas hay en cada uno */
function WeekStrip({ items, todo, t, g }: { items: PItem[]; todo: any[]; t: string; g: GEvent[] }) {
  const d0 = parse(t); const mon = addDays(t, -((d0.getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  const L = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  return (
    <Link href="/planning#week" className="week-strip" aria-label="Ver la semana en la agenda">
      {days.map((d, i) => {
        const n = items.filter((x) => x.date === d).length + g.filter((x) => x.date <= d && x.endDate >= d).length + todo.filter((x) => x.due === d && x.status !== 'Hecho').length;
        return <span key={d} className={`ws-d ${d === t ? 'now' : ''} ${d < t ? 'past' : ''}`}><small>{L[i]}</small><b>{parse(d).getDate()}</b><i>{Array.from({ length: Math.min(n, 3) }, (_, k) => <em key={k} />)}</i></span>;
      })}
    </Link>
  );
}

const inDays = (n: number) => (n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : `En ${n} días`);

/** Lo que viene: cumpleaños y fechas importantes, y cobros de suscripciones */
function Upcoming() {
  const t = today();
  const [dates] = useStore<any[]>('rel:dates', []); const [subs] = useStore<any[]>('res:subs', []);
  const list = [
    ...dates.filter((r) => r.date).map((r) => { const n = r.yearly ? nextAnnual(r.date) : { date: r.date, days: daysBetween(t, r.date) };
      return { id: 'd' + r.id, title: r.name, kind: r.kind || 'Fecha', date: n.date, days: n.days, area: 'relationships', href: '/relationships#dates' }; }),
    ...subs.filter((r) => r.renewal && r.active !== false).map((r) => ({ id: 's' + r.id, title: r.name, kind: `Cobro · ${eur(Number(r.cost) || 0)}`, date: r.renewal, days: daysBetween(t, r.renewal), area: 'resources', href: '/resources#subs' })),
  ].filter((x) => x.days >= 0 && x.days <= 30).sort((a, b) => a.days - b.days).slice(0, 6);
  if (!list.length) return null;
  return (
    <section className="card">
      <header className="card-h"><h3><AreaChip id="relationships" size={28} />Próximamente</h3><span className="muted small">30 días</span></header>
      <div className="card-b">{list.map((x) => (
        <Link key={x.id} href={x.href} className="up-i"><AreaChip id={x.area} size={32} /><span className="up-t"><b>{x.title}</b><small>{x.kind} · {fdate(x.date)}</small></span><span className={`up-d ${x.days <= 3 ? 'soon' : ''}`}>{inDays(x.days)}</span></Link>
      ))}</div>
    </section>
  );
}

/** Resumen de los últimos 7 días: hábitos día a día, tareas hechas, gasto y entrenos */
function MyWeek({ habits, todo, tx }: { habits: { days: string[] }[]; todo: any[]; tx: Tx[] }) {
  const t = today(); const from = addDays(t, -6); const prevFrom = addDays(t, -13);
  const [workouts] = useStore<any[]>('hf:workouts', []);
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i));
  const L = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const hPct = days.map((d) => (habits.length ? habits.filter((h) => h.days.includes(d)).length / habits.length : 0));
  const doneW = todo.filter((x) => x.doneAt && x.doneAt >= from).length;
  const spend = (a: string, b: string) => sum(tx.filter((x) => x.type === 'Gasto' && x.date >= a && x.date <= b).map((x) => x.amount));
  const sW = spend(from, t), sP = spend(prevFrom, addDays(from, -1));
  const wk = workouts.filter((x) => x.date >= from).length;
  if (!habits.length && !doneW && !sW && !wk) return null;
  const diff = sP ? Math.round(((sW - sP) / sP) * 100) : 0;
  return (
    <section className="card">
      <header className="card-h"><h3><AreaChip id="vision" size={28} />Tus últimos 7 días</h3></header>
      <div className="card-b">
        {habits.length > 0 && <div className="wk-bars" aria-label="Hábitos cumplidos cada día">
          {days.map((d, i) => <span key={d} className={d === t ? 'now' : ''} title={`${Math.round(hPct[i] * 100)}% de hábitos`}><i><em style={{ height: `${Math.max(6, hPct[i] * 100)}%`, opacity: hPct[i] ? 1 : .25 }} /></i><small>{L[parse(d).getDay()]}</small></span>)}
          <div className="wk-l"><b>{Math.round((sum(hPct) / 7) * 100)}%</b><small>de hábitos cumplidos</small></div>
        </div>}
        <div className="wk-n">
          <div><b>{doneW}</b><small>{doneW === 1 ? 'tarea hecha' : 'tareas hechas'}</small></div>
          <div><b>{wk}</b><small>{wk === 1 ? 'entreno' : 'entrenos'}</small></div>
          <div><b>{eur(sW)}</b><small>gastado{sP ? <> · <span className={diff > 0 ? 'neg' : 'pos'}>{diff > 0 ? '+' : ''}{diff}%</span> vs. semana anterior</> : ''}</small></div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const t = today(); const d = parse(t);
  const [focus, setFocus] = useStore<string>('home:focus:' + t, '');
  const [focusDone, setFocusDone] = useStore<boolean>('home:focusdone:' + t, false);
  const [items, setItems] = useStore<PItem[]>('plan:items', []);
  const [todo, setTodo] = useStore<any[]>('plan:todo', []);
  const [q] = useStore<any[]>('vis:quarter', []); const [an] = useStore<any[]>('vis:annual', []);
  const [tx, setTx] = useStore<Tx[]>('fin:tx', []); const [assets] = useStore<any[]>('fin:assets', []); const [sav] = useStore<any[]>('fin:sav', []);
  const [inv] = useStore<any[]>('fin:inv', []); const [debts] = useStore<any[]>('fin:debts', []);
  const [meas] = useStore<any[]>('hf:measures', []); const [sleep] = useStore<any[]>('hf:sleep', []);
  const [habits, setHabits] = useStore<{ id: string; name: string; days: string[] }[]>('plan:habits', []);
  const [, setNotes] = useStore<any[]>('brain:notes', []);
  const [projects] = useStore<any[]>('projects:index', PROJECT_SEED);
  const [apps] = useStore<any[]>('home:apps', APP_SEED);
  const lines = useAreaLines();
  const wkMon = addDays(t, -((parse(t).getDay() + 6) % 7));
  const { events: gAll, calendars: gCals } = useGcal(wkMon < t ? wkMon : t, addDays(t, 7));
  const gWeek = gAll;
  const gToday = gAll.filter((e) => e.date <= t && e.endDate >= t);
  const gNext = gAll.filter((e) => e.date > t && e.date <= addDays(t, 7));
  const [editApps, setEditApps] = useState(false);
  const [quick, setQuick] = useState<Quick>('');
  const [f, setF] = useState<Record<string, any>>({});
  const [newTask, setNewTask] = useState('');
  const [ask, setAsk] = useState('');
  const [toast, setToast] = useState<{ m: string; undo?: () => void } | null>(null);

  const todayItems = items.filter((i) => i.date === t);
  const pending = todo.filter((x) => x.status !== 'Hecho').sort((a, b) => ((a.due || '9') < (b.due || '9') ? -1 : 1));
  const overdue = pending.filter((x) => x.due && x.due < t).length;
  const dueToday = pending.filter((x) => x.due && x.due <= t);
  const hDone = habits.filter((h) => h.days.includes(t)).length;
  const doneToday = todo.filter((x) => x.status === 'Hecho' && x.doneAt === t).length;
  const hasFocus = !!focus.trim();
  const now = new Date().toTimeString().slice(0, 5);
  const gTimed = gToday.filter((e) => !e.allDay && e.date === t);
  const gPast = gTimed.filter((e) => (e.end || e.time) <= now).length;
  const total = todayItems.length + habits.length + dueToday.length + doneToday + (hasFocus ? 1 : 0) + gTimed.length;
  const done = todayItems.filter((i) => i.done).length + hDone + doneToday + (hasFocus && focusDone ? 1 : 0) + gPast;
  const goals = [...q.filter((g) => g.status === 'En marcha'), ...an.filter((g) => g.status === 'En marcha')].slice(0, 4);
  const upcoming = items.filter((i) => i.date > t && i.date <= addDays(t, 7)).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))).slice(0, 5);
  const mt = monthTotals(tx, monthOf(t)); const nw = netWorth(assets, sav, inv, debts);
  const lastW = [...meas].filter((m) => m.weight).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const sl = sleep.filter((s) => s.date >= addDays(t, -6) && s.hours); const slAvg = sl.length ? sum(sl.map((s) => s.hours)) / sl.length : 0;
  const hour = new Date().getHours();
  const hello = hour < 6 ? 'Buenas noches' : hour < 14 ? 'Buenos días' : hour < 21 ? 'Buenas tardes' : 'Buenas noches';
  const summary = total && done >= total && !gToday.some((e) => !e.allDay && e.time > new Date().toTimeString().slice(0, 5)) ? 'Lo has hecho todo por hoy. Buen trabajo: el resto es tiempo tuyo.' : !total && !pending.length && !gToday.length ? 'Día despejado. Elige lo único que tiene que pasar hoy y empieza por ahí.'
    : [(todayItems.length + gToday.length) && plural(todayItems.length + gToday.length, 'evento', 'eventos'), pending.length && plural(pending.length, 'tarea pendiente', 'tareas pendientes'), habits.length && `${hDone}/${habits.length} hábitos`].filter(Boolean).join(' · ');
  const numbers = [
    (assets.length || sav.length || inv.length || debts.length) && { l: 'Patrimonio', v: eur(nw), c: '#059669', href: '/finance' },
    tx.some((x) => x.date && monthOf(x.date) === monthOf(t)) && { l: 'Ahorro del mes', v: `${Math.round(mt.rate)}%`, s: `${eur(mt.bal)} de ${eur(mt.inc)}`, c: '#059669', href: '/finance' },
    lastW && { l: 'Peso', v: `${lastW.weight} kg`, s: fdate(lastW.date), c: '#e11d48', href: '/health' },
    slAvg && { l: 'Sueño medio', v: `${slAvg.toFixed(1)} h`, s: 'últimos 7 días', c: '#7c3aed', href: '/health' },
  ].filter(Boolean) as { l: string; v: string; s?: string; c: string; href: string }[];

  const timer = useRef<any>(null);
  const flash = (m: string, undo?: () => void) => { clearTimeout(timer.current); setToast({ m, undo }); timer.current = setTimeout(() => setToast(null), undo ? 5000 : 2200); };
  const openQuick = (k: Quick) => { setF(k === 'money' ? { type: 'Gasto', category: 'Comida', date: t } : k === 'event' ? { date: t } : {}); setQuick(k); };
  const addTask = (task: string, due?: string) => { if (!task.trim()) return ''; const id = uid(); setTodo((a) => [{ id, _c: Date.now(), task: task.trim(), status: 'Por hacer', priority: 'Media', due: due || '', area: '', notes: '' }, ...a]); return id; };
  const drop = (setter: (u: (p: any[]) => any[]) => void, id: string) => () => { setter((a) => a.filter((x) => x.id !== id)); setToast(null); };
  const saveQuick = () => {
    const id = uid();
    if (quick === 'task') { if (!f.task?.trim()) return; const tid = addTask(f.task, f.due); flash('Tarea añadida', drop(setTodo, tid)); }
    if (quick === 'event') { if (!f.title?.trim()) return; setItems((a) => [...a, { id, title: f.title.trim(), date: f.date || t, time: f.time || '' }]); flash('Evento añadido a la agenda', drop(setItems as any, id)); }
    if (quick === 'money') { if (!Number(f.amount)) return; setTx((a) => [{ id, _c: Date.now(), date: f.date || t, type: f.type, category: f.category, amount: Number(f.amount), note: f.note || f.category } as any, ...a]); flash(f.type === 'Gasto' ? `Gasto de ${eur(Number(f.amount))} apuntado` : `Ingreso de ${eur(Number(f.amount))} apuntado`, drop(setTx as any, id)); }
    if (quick === 'note') { if (!(f.title || f.body)?.trim()) return; setNotes((a) => [{ id, title: f.title || '', body: f.body || '', date: t, t: Date.now() }, ...a]); flash('Guardado en tu segundo cerebro', drop(setNotes, id)); }
    setQuick('');
  };
  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }));
  // El buscador puede pedir abrir un «añadir» (desde Inicio por evento, desde otra página con ?add=)
  useEffect(() => {
    const k = new URLSearchParams(location.search).get('add') as Quick | null;
    if (k && ['task', 'event', 'money', 'note'].includes(k)) { openQuick(k); history.replaceState(null, '', location.pathname); }
    const on = (e: Event) => openQuick((e as CustomEvent).detail);
    addEventListener('dash:quick', on); return () => removeEventListener('dash:quick', on);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const QUICK: [Quick, string, string, string][] = [
    ['task', 'Tarea', ICONS.check, '#2563eb'], ['event', 'Evento', ICONS.planning, '#7c3aed'],
    ['money', 'Gasto o ingreso', ICONS.euro, '#059669'], ['note', 'Idea o nota', ICONS.brain, '#ca8a04'],
  ];

  return (
    <>
      <section className="hero">
        <div className="hero-t">
          <span className="hero-d">{cap(WEEKDAYS_LONG[(d.getDay() + 6) % 7])}, {d.getDate()} de {MONTHS[d.getMonth()]}</span>
          <h1>{hello}, Oriol</h1>
          <p>{summary}</p>
          <label className="focus"><span><Icon d={ICONS.sun} size={16} />Foco de hoy</span>
            <span className={`focus-r ${hasFocus && focusDone ? 'ok' : ''}`}>
              <input value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="Lo único que tiene que pasar hoy…" />
              {hasFocus && <button type="button" className="focus-ok" aria-pressed={focusDone} onClick={(e) => { e.preventDefault(); setFocusDone(!focusDone); if (!focusDone) flash('¡Foco cumplido! Lo importante, hecho.'); }}><Icon d={ICONS.check} size={16} stroke={2.6} />{focusDone ? 'Hecho' : 'Marcar hecho'}</button>}
            </span></label>
          <WeekStrip items={items} todo={todo} t={t} g={gWeek} />
        </div>
        <Ring value={total ? done / total : 0} free={!total} label={`${done} de ${total} hecho`} />
      </section>

      <form className="askbar" onSubmit={(e) => { e.preventDefault(); const v = ask.trim(); if (!v) return; dispatchEvent(new CustomEvent('dash:chat', { detail: v })); setAsk(''); }}>
        <Icon d={ICONS.chat} size={20} />
        <input value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Apunta o busca: «gasto 12 comida», «qué tengo el viernes»…" aria-label="Escribe para apuntar o buscar" enterKeyHint="send" />
        <button type="submit" className="btn primary sm">Enviar</button>
      </form>
      <div className="quick" role="group" aria-label="Añadir rápido">
        {QUICK.map(([k, l, ic, c]) => (
          <button key={k} type="button" className="qa" style={{ ['--c' as any]: c }} onClick={() => openQuick(k)}>
            <span className="qa-i"><Icon d={ic} size={20} stroke={2} /></span><span><small>Añadir</small>{l}</span>
          </button>
        ))}
      </div>

      <div className="grid g2 home-today">
        <section className="card">
          <header className="card-h"><h3><AreaChip id="planning" size={28} />Hoy en tu agenda</h3><Link href="/planning" className="more">Ver agenda <Icon d={ICONS.arrow} size={14} /></Link></header>
          <div className="card-b">
            {gToday.map((e) => <div key={e.id} className="g-ev" style={{ ['--c' as any]: e.color }}><i /><small>{e.allDay || e.date !== t ? 'Todo el día' : `${e.time}${e.end ? `–${e.end}` : ''}`}</small><span>{e.title}{e.location && <span className="muted small"> · {e.location}</span>}</span><em>{e.cal}</em></div>)}
            <DayList storeKey="plan:items" date={t} compact quiet={gToday.length > 0} />
            {!gCals.length && <Link href="/connections" className="g-cta"><Icon d={ICONS.link} size={16} />Conecta Google Calendar para ver aquí tus eventos sin apuntarlos</Link>}
            {(upcoming.length > 0 || gNext.length > 0) && <div className="next"><div className="nav-t">Próximos días</div>{[...upcoming.map((x) => ({ id: x.id, date: x.date, time: x.time || '', title: x.title, c: '' })), ...gNext.map((e) => ({ id: e.id, date: e.date, time: e.allDay ? '' : e.time, title: e.title, c: e.color }))].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 6).map((x) => <div key={x.id} className="next-i" style={x.c ? { ['--c' as any]: x.c } : undefined}><span>{fdate(x.date)}{x.time ? ` · ${x.time}` : ''}</span>{x.c && <i className="next-dot" />}{x.title}</div>)}</div>}
          </div>
        </section>
        <section className="card">
          <header className="card-h"><h3><AreaChip id="vision" size={28} />Tareas</h3><span className="row">{overdue > 0 && <span className="pill bad">{overdue} vencida{overdue > 1 ? 's' : ''}</span>}<Link href="/planning" className="more">Todas <Icon d={ICONS.arrow} size={14} /></Link></span></header>
          <div className="card-b">
            {pending.slice(0, 7).map((x) => (
              <label key={x.id} className="task">
                <input type="checkbox" onChange={() => { const prev = x.status; setTodo((a) => a.map((y) => (y.id === x.id ? { ...y, status: 'Hecho', doneAt: t } : y))); flash('¡Hecha! Una menos', () => { setTodo((a) => a.map((y) => (y.id === x.id ? { ...y, status: prev, doneAt: undefined } : y))); setToast(null); }); }} />
                <span className="task-t">{x.task}</span>
                {x.due && <span className={`task-d ${x.due < t ? 'bad' : x.due === t ? 'now' : ''}`}>{x.due === t ? 'Hoy' : fdate(x.due)}</span>}
              </label>
            ))}
            {!pending.length && <div className="calm"><Icon d={ICONS.check} size={20} />Nada pendiente. Disfrútalo.</div>}
            <form className="addline" onSubmit={(e) => { e.preventDefault(); addTask(newTask); setNewTask(''); }}>
              <Icon d={ICONS.plus} size={16} /><input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="Nueva tarea y Enter" aria-label="Nueva tarea" />
            </form>
          </div>
        </section>
      </div>

      <section className="card habits-card">
        <header className="card-h"><h3><AreaChip id="health" size={28} />Hábitos de hoy</h3><Link href="/planning" className="more">Gestionar <Icon d={ICONS.arrow} size={14} /></Link></header>
        <div className="card-b">
          {habits.length ? <div className="hpills">{habits.map((h) => { const on = h.days.includes(t); return (
            <button key={h.id} type="button" className={`hpill ${on ? 'on' : ''}`} aria-pressed={on}
              onClick={() => setHabits((a) => a.map((x) => (x.id === h.id ? { ...x, days: on ? x.days.filter((y) => y !== t) : [...x.days, t] } : x)))}>
              <span className="hp-c"><Icon d={ICONS.check} size={14} stroke={2.6} /></span>{h.name}
              {streak(h.days, t) > 1 && <span className="hp-s" title={`${streak(h.days, t)} días seguidos`}><Icon d={ICONS.flame} size={13} stroke={2} />{streak(h.days, t)}</span>}</button>); })}</div>
            : <div className="calm"><Icon d={ICONS.sparkle} size={20} />Aún no tienes hábitos. <Link href="/planning">Créalos en Agenda → Hábitos</Link> y márcalos aquí cada día con un toque.</div>}
        </div>
      </section>

      <div className="grid g2 home-more"><MyWeek habits={habits} todo={todo} tx={tx} /><Upcoming /></div>

      <h2 className="sec-t">Tu vida, por áreas</h2>
      <div className="tiles">
        {AREAS.filter((a) => a.id !== 'home').map((a, i) => (
          <Link key={a.id} href={`/${a.id}`} className="tile" style={{ ['--c' as any]: a.color, ['--i' as any]: i }}>
            <AreaChip id={a.id} size={40} />
            <b>{a.label}</b>
            <span>{lines[a.id]}</span>
            <i className="tile-go"><Icon d={ICONS.arrow} size={16} /></i>
          </Link>
        ))}
      </div>

      {(goals.length > 0 || numbers.length > 0) && (
        <div className="grid g2" style={{ marginTop: 18 }}>
          {goals.length > 0 && <section className="card"><header className="card-h"><h3><AreaChip id="vision" size={28} />Objetivos en marcha</h3><Link href="/vision" className="more">Visión <Icon d={ICONS.arrow} size={14} /></Link></header>
            <div className="card-b">{goals.map((g) => <div key={g.id} className="goal"><div className="row between"><span>{g.objective || g.goal}</span><b>{g.progress || 0}%</b></div><Progress value={g.progress || 0} /></div>)}</div></section>}
          {numbers.length > 0 && <section className="card"><header className="card-h"><h3><AreaChip id="finance" size={28} />Tus números</h3></header>
            <div className="card-b nums">{numbers.map((n) => <Link key={n.l} href={n.href} className="num" style={{ ['--c' as any]: n.c }}><span>{n.l}</span><b>{n.v}</b>{n.s && <small>{n.s}</small>}</Link>)}</div></section>}
        </div>
      )}

      {projects.filter((p) => p.status === 'Activo').length > 0 && <>
        <div className="sec-row"><h2 className="sec-t">Proyectos activos</h2><Link href="/projects" className="more">Todos <Icon d={ICONS.arrow} size={14} /></Link></div>
        <div className="projs">{projects.filter((p) => p.status === 'Activo').map((p, i) => <ProjectCard key={p.id} p={p} i={i} />)}</div>
      </>}

      <div className="sec-row"><h2 className="sec-t">Accesos rápidos</h2><Btn sm variant="ghost" onClick={() => setEditApps(true)}>Editar</Btn></div>
      <div className="apps">{apps.map((a) => <AppTile key={a.id} a={a} />)}</div>

      <Modal open={editApps} onClose={() => setEditApps(false)} title="Accesos rápidos" footer={<Btn onClick={() => setEditApps(false)}>Cerrar</Btn>}>
        <div style={{ gridColumn: '1/-1' }}>
          <RecordList storeKey="home:apps" seed={APP_SEED as any} fields={[{ key: 'name', label: 'Nombre' }, { key: 'url', label: 'URL', type: 'url' }]} sort={{ key: '_c', dir: 'desc' }} addLabel="Añadir app" />
        </div>
      </Modal>

      <Modal open={!!quick} onClose={() => setQuick('')} title={quick === 'task' ? 'Nueva tarea' : quick === 'event' ? 'Nuevo evento' : quick === 'money' ? 'Apuntar dinero' : 'Nueva idea o nota'}
        footer={<><Btn onClick={() => setQuick('')}>Cancelar</Btn><Btn variant="primary" onClick={saveQuick}>Guardar</Btn></>}>
        <form className="qform" onSubmit={(e) => { e.preventDefault(); saveQuick(); }}>
          {quick === 'task' && <>
            <label className="field full"><span>¿Qué tienes que hacer?</span><input className="input" autoFocus value={f.task || ''} onChange={(e) => set('task', e.target.value)} placeholder="Ej. Llamar al club X" /></label>
            <label className="field full"><span>¿Para cuándo? (opcional)</span><input className="input" type="date" value={f.due || ''} onChange={(e) => set('due', e.target.value)} /></label>
          </>}
          {quick === 'event' && <>
            <label className="field full"><span>¿Qué es?</span><input className="input" autoFocus value={f.title || ''} onChange={(e) => set('title', e.target.value)} placeholder="Ej. Reunión con Recomed" /></label>
            <label className="field"><span>Día</span><input className="input" type="date" value={f.date || t} onChange={(e) => set('date', e.target.value)} /></label>
            <label className="field"><span>Hora (opcional)</span><input className="input" type="time" value={f.time || ''} onChange={(e) => set('time', e.target.value)} /></label>
          </>}
          {quick === 'money' && <>
            <div className="field full"><div className="seg big">{['Gasto', 'Ingreso'].map((x) => <button key={x} type="button" className={f.type === x ? 'on' : ''} onClick={() => setF((y) => ({ ...y, type: x, category: x === 'Ingreso' ? 'Nómina' : 'Comida' }))}>{x}</button>)}</div></div>
            <label className="field"><span>Importe (€)</span><input className="input" autoFocus type="number" inputMode="decimal" step="any" value={f.amount ?? ''} onChange={(e) => set('amount', e.target.value)} placeholder="0" /></label>
            <label className="field"><span>Categoría</span><select className="sel" style={{ width: '100%' }} value={f.category} onChange={(e) => set('category', e.target.value)}>{FIN_CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="field"><span>Concepto (opcional)</span><input className="input" value={f.note || ''} onChange={(e) => set('note', e.target.value)} placeholder="Ej. Cena con el equipo" /></label>
            <label className="field"><span>Día</span><input className="input" type="date" value={f.date || t} onChange={(e) => set('date', e.target.value)} /></label>
          </>}
          {quick === 'note' && <>
            <label className="field full"><span>Título</span><input className="input" autoFocus value={f.title || ''} onChange={(e) => set('title', e.target.value)} placeholder="Ej. Idea para la charla del Laietà" /></label>
            <label className="field full"><span>Detalle (opcional)</span><textarea className="ta" rows={4} value={f.body || ''} onChange={(e) => set('body', e.target.value)} /></label>
          </>}
          <button type="submit" hidden />
        </form>
      </Modal>
      {toast && <div className="toast" role="status"><span>{toast.m}</span>{toast.undo && <button type="button" onClick={toast.undo}>Deshacer</button>}</div>}
    </>
  );
}
