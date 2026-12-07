'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { today, addDays, parse, MONTHS, WEEKDAYS_LONG, cap, eur, sum, fdate, monthOf, uid, safeUrl, daysBetween } from '@/lib/util';
import { PROJECT_SEED, APP_SEED } from '@/lib/seeds';
import { netWorth, monthTotals, Tx } from '@/lib/fin';
import { Card, Stat, PageHead, Progress, Badge, Modal, Btn } from '@/components/ui';
import { habitStats } from '@/components/Habit';
import { DayList, PItem } from '@/components/Planner';
import RecordList from '@/components/RecordList';

function ProjectPulse({ p }: { p: any }) {
  const [tasks] = useStore<any[]>(`proj:${p.id}:tasks`, []);
  const open = tasks.filter((t) => t.status !== 'Hecho'); const pct = tasks.length ? ((tasks.length - open.length) / tasks.length) * 100 : 0;
  return (
    <Link href={`/projects/view?id=${encodeURIComponent(p.id)}`} className="pcard">
      <div className="row between"><span className="e">{p.emoji}</span><Badge>{p.status}</Badge></div>
      <h3 style={{ margin: '8px 0 2px' }}>{p.name}</h3>
      <div className="small muted" style={{ marginBottom: 8 }}>{open.length} tareas abiertas</div>
      <Progress value={pct} />
    </Link>
  );
}

export default function Home() {
  const t = today(); const d = parse(t);
  const [focus, setFocus] = useStore<string>('home:focus:' + t, '');
  const [items] = useStore<PItem[]>('plan:items', []);
  const [todo, setTodo] = useStore<any[]>('plan:todo', []);
  const [q] = useStore<any[]>('vis:quarter', []); const [an] = useStore<any[]>('vis:annual', []);
  const [tx] = useStore<Tx[]>('fin:tx', []); const [assets] = useStore<any[]>('fin:assets', []); const [sav] = useStore<any[]>('fin:sav', []);
  const [inv] = useStore<any[]>('fin:inv', []); const [debts] = useStore<any[]>('fin:debts', []); const [fi] = useStore<any>('fin:fi', {});
  const [meas] = useStore<any[]>('hf:measures', []); const [wk] = useStore<any[]>('hf:workouts', []); const [sleep] = useStore<any[]>('hf:sleep', []);
  const [habits] = useStore<any[]>('plan:habits', []);
  const [projects] = useStore<any[]>('projects:index', PROJECT_SEED);
  const [apps] = useStore<any[]>('home:apps', APP_SEED);
  const [editApps, setEditApps] = useState(false);

  const todayItems = items.filter((i) => i.date === t);
  const upcoming = items.filter((i) => i.date > t && i.date <= addDays(t, 7)).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))).slice(0, 8);
  const pending = todo.filter((x) => x.status !== 'Hecho').sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1).slice(0, 8);
  const goals = [...q.filter((g) => g.status === 'En marcha'), ...an.filter((g) => g.status === 'En marcha')].slice(0, 6);
  const mt = monthTotals(tx, monthOf(t)); const nw = netWorth(assets, sav, inv, debts);
  const fiNum = fi.monthly ? (fi.monthly * 12) / ((fi.swr || 4) / 100) : 0; const fiPct = fiNum ? Math.min(100, ((sum(inv.map((i) => i.current)) + sum(sav.map((s) => s.current))) / fiNum) * 100) : 0;
  const lastW = [...meas].filter((m) => m.weight).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const wkCount = wk.filter((w) => w.date >= addDays(t, -6)).length;
  const sl = sleep.filter((s) => s.date >= addDays(t, -6) && s.hours); const slAvg = sl.length ? sum(sl.map((s) => s.hours)) / sl.length : 0;
  const hs = habits.length ? habitStats(habits as any) : null;
  const hour = new Date().getHours();

  return (
    <>
      <PageHead n="01 · Centro de control" title={`${hour < 14 ? 'Buenos días' : hour < 21 ? 'Buenas tardes' : 'Buenas noches'}, Oriol`} sub={`${cap(WEEKDAYS_LONG[(d.getDay() + 6) % 7])}, ${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`} />
      <div className="stack">
        <Card title="Resumen del día">
          <div className="grid g4" style={{ marginBottom: 14 }}>
            <Stat label="Eventos hoy" value={todayItems.length} sub={`${todayItems.filter((i) => i.done).length} hechos`} />
            <Stat label="Tareas pendientes" value={todo.filter((x) => x.status !== 'Hecho').length} sub={`${todo.filter((x) => x.status !== 'Hecho' && x.due && x.due < t).length} vencidas`} />
            <Stat label="Hábitos hoy" value={hs ? `${hs.done}/${hs.total}` : '—'} />
            <Stat label="Próximos 7 días" value={upcoming.length} sub="eventos" />
          </div>
          <label className="nb"><span>Foco del día — lo único que tiene que pasar hoy</span><input className="input" value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="Ej. Cerrar la reunión con el club X" /></label>
        </Card>

        <div className="grid g2">
          <Card title="Hoy en el planner" action={<Link href="/planning" className="small">Planning →</Link>}><DayList storeKey="plan:items" date={t} compact /></Card>
          <Card title="Tareas pendientes" action={<Link href="/planning" className="small">To-do →</Link>}>
            {pending.length ? pending.map((x) => (
              <div key={x.id} className="item"><input type="checkbox" onChange={() => setTodo((a) => a.map((y) => (y.id === x.id ? { ...y, status: 'Hecho' } : y)))} /><span style={{ flex: 1 }}>{x.task}</span>{x.due && <span className={`tiny ${x.due < t ? '' : 'muted'}`} style={{ color: x.due < t ? 'var(--danger)' : undefined }}>{fdate(x.due)}</span>}</div>
            )) : <div className="muted small">Sin tareas pendientes 🎉</div>}
          </Card>
        </div>

        <div className="grid g2">
          <Card title="Próximos eventos (7 días)">
            {upcoming.length ? upcoming.map((x) => <div key={x.id} className="item"><span className="tiny muted" style={{ width: 70 }}>{fdate(x.date)} {x.time}</span><span>{x.title}</span></div>) : <div className="muted small">Nada programado.</div>}
          </Card>
          <Card title="Objetivos activos" action={<Link href="/vision" className="small">Vision →</Link>}>
            {goals.length ? goals.map((g) => <div key={g.id} style={{ marginBottom: 10 }}><div className="row between small"><span>{g.objective || g.goal}</span><span className="muted">{g.progress || 0}%</span></div><Progress value={g.progress || 0} /></div>) : <div className="muted small">Marca objetivos anuales o trimestrales como “En marcha”.</div>}
          </Card>
        </div>

        <Card title="Indicadores personales">
          <div className="grid g4">
            <Stat label="Patrimonio neto" value={eur(nw)} />
            <Stat label="Ahorro este mes" value={`${Math.round(mt.rate)}%`} sub={`${eur(mt.bal)} de ${eur(mt.inc)}`} tone={mt.bal >= 0 ? 'pos' : 'neg'} />
            <Stat label="Hacia independencia fin." value={fiNum ? `${Math.round(fiPct)}%` : '—'} sub={fiNum ? `objetivo ${eur(fiNum)}` : 'Configúralo en Finance'} />
            <Stat label="Peso" value={lastW ? `${lastW.weight} kg` : '—'} sub={lastW ? fdate(lastW.date) : ''} />
            <Stat label="Entrenos (7 días)" value={wkCount} />
            <Stat label="Sueño medio (7 días)" value={slAvg ? `${slAvg.toFixed(1)} h` : '—'} />
          </div>
        </Card>

        <Card title="Proyectos" action={<Link href="/projects" className="small">Todos →</Link>}>
          <div className="grid g3">{projects.filter((p) => p.status === 'Activo').map((p) => <ProjectPulse key={p.id} p={p} />)}</div>
        </Card>

        <Card title="Accesos rápidos" action={<Btn sm onClick={() => setEditApps(true)}>Editar</Btn>}>
          <div className="apps">{apps.map((a) => { const u = safeUrl(a.url); return u ? (
            <a key={a.id} className="app" href={u} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" src={`https://www.google.com/s2/favicons?domain=${new URL(u).hostname}&sz=64`} />{a.name}
            </a>) : null; })}</div>
        </Card>
      </div>
      <Modal open={editApps} onClose={() => setEditApps(false)} title="Accesos rápidos" footer={<Btn onClick={() => setEditApps(false)}>Cerrar</Btn>}>
        <div style={{ gridColumn: '1/-1' }}>
          <RecordList storeKey="home:apps" seed={APP_SEED as any} fields={[{ key: 'name', label: 'Nombre' }, { key: 'url', label: 'URL', type: 'url' }]} sort={{ key: '_c', dir: 'desc' }} addLabel="Añadir app" />
        </div>
      </Modal>
    </>
  );
}
