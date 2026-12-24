'use client';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { PROJECT_SEED } from '@/lib/seeds';
import { STATUSES, PFIELDS } from '@/lib/projectMeta';
import { fdate, today } from '@/lib/util';
import { PageHead, Tabs, Card, Progress, Badge } from '@/components/ui';
import RecordList from '@/components/RecordList';

function stats(tasks: any[]) { const open = tasks.filter((t) => t.status !== 'Hecho'); return { open: open.length, pct: tasks.length ? ((tasks.length - open.length) / tasks.length) * 100 : 0, next: open.filter((t) => t.due).sort((a, b) => (a.due < b.due ? -1 : 1))[0] }; }

function Card1({ p }: { p: any }) {
  const [tasks] = useStore<any[]>(`proj:${p.id}:tasks`, []); const s = stats(tasks);
  return (
    <Link href={`/projects/view?id=${encodeURIComponent(p.id)}`} className="pcard">
      <div className="row between"><span className="e">{p.emoji}</span><Badge i={STATUSES.indexOf(p.status)}>{p.status}</Badge></div>
      <h3 style={{ margin: '8px 0 2px' }}>{p.name}</h3><div className="small muted" style={{ minHeight: 36 }}>{p.desc || p.category}</div>
      <div className="row between tiny muted" style={{ margin: '8px 0 4px' }}><span>{s.open} abiertas</span><span>{Math.round(s.pct)}%</span></div><Progress value={s.pct} />
    </Link>
  );
}
function Tasks({ p }: { p: any }) {
  const [tasks] = useStore<any[]>(`proj:${p.id}:tasks`, []); const open = tasks.filter((t) => t.status !== 'Hecho');
  return (
    <Card title={<Link href={`/projects/view?id=${encodeURIComponent(p.id)}`}>{p.emoji} {p.name}</Link>} action={<span className="muted small">{open.length} abiertas</span>}>
      {open.length ? open.slice(0, 8).map((t) => <div key={t.id} className="item"><span style={{ flex: 1 }}>{t.task}</span><Badge>{t.status}</Badge>{t.due && <span className="tiny muted">{fdate(t.due)}</span>}</div>) : <div className="muted small">Sin tareas abiertas.</div>}
    </Card>
  );
}
function Progress1({ p }: { p: any }) { const [tasks] = useStore<any[]>(`proj:${p.id}:tasks`, []); const s = stats(tasks); return <div style={{ marginBottom: 14 }}><div className="row between small"><span>{p.emoji} {p.name}</span><span className="muted">{tasks.length - s.open}/{tasks.length} · {Math.round(s.pct)}%</span></div><Progress value={s.pct} /></div>; }

export default function Projects() {
  const [ps] = useStore<any[]>('projects:index', PROJECT_SEED);
  const grid = (st: string) => { const l = ps.filter((p) => p.status === st); return l.length ? <div className="grid g3">{l.map((p) => <Card1 key={p.id} p={p} />)}</div> : <div className="empty">Nada en “{st}”.</div>; };
  return (
    <>
      <PageHead n="08" title="Proyectos" sub="Cada proyecto con su calendario, tareas, finanzas, reuniones y carpetas." />
      <Tabs tabs={[
        { id: 'act', label: 'Activos', node: grid('Activo') }, { id: 'idea', label: 'Ideas pendientes', node: grid('Idea') }, { id: 'done', label: 'Completados', node: grid('Completado') },
        { id: 'board', label: 'Gestionar', node: <RecordList storeKey="projects:index" seed={PROJECT_SEED} titleField="name" groupBy="status" defaultView="board" fields={PFIELDS} columns={['name', 'category', 'status', 'template']} cardFields={['category']} addLabel="Nuevo proyecto" /> },
        { id: 'tasks', label: 'Tareas por proyecto', node: <div className="grid g2">{ps.filter((p) => p.status !== 'Completado').map((p) => <Tasks key={p.id} p={p} />)}</div> },
        { id: 'prog', label: 'Seguimiento', node: <Card title="Progreso (tareas completadas)">{ps.map((p) => <Progress1 key={p.id} p={p} />)}</Card> },
      ]} />
    </>
  );
}
