'use client';
import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { PROJECT_SEED } from '@/lib/seeds';
import { STATUSES, TIERS, PIPE } from '@/lib/projectMeta';
import { eur, sum, today, fdateY, gcalLink, safeUrl, fdate } from '@/lib/util';
import { PageHead, Tabs, Card, Stat, Progress, Badge, NoteBox, Btn } from '@/components/ui';
import RecordList from '@/components/RecordList';
import Planner from '@/components/Planner';
import NotesPane from '@/components/NotesPane';

const K = (id: string, s: string) => `proj:${id}:${s}`;

function Summary({ id, clubs }: { id: string; clubs: boolean }) {
  const [ps, setPs] = useStore<any[]>('projects:index', PROJECT_SEED);
  const p = ps.find((x) => x.id === id)!;
  const [tasks] = useStore<any[]>(K(id, 'tasks'), []); const [meets] = useStore<any[]>(K(id, 'meetings'), []); const [tx] = useStore<any[]>(K(id, 'fin'), []); const [cl] = useStore<any[]>(K(id, 'clubs'), []);
  const upd = (ch: any) => setPs((a) => a.map((x) => (x.id === id ? { ...x, ...ch } : x)));
  const open = tasks.filter((t) => t.status !== 'Hecho'); const t = today();
  const next = meets.filter((m) => m.date >= t).sort((a, b) => (a.date < b.date ? -1 : 1))[0];
  const inc = sum(tx.filter((x) => x.type === 'Ingreso').map((x) => x.amount)), exp = sum(tx.filter((x) => x.type === 'Gasto').map((x) => x.amount));
  return (
    <div className="stack">
      <div className="grid g4">
        <Stat label="Tareas abiertas" value={open.length} sub={`${tasks.length - open.length} completadas`} />
        <Stat label="Próxima reunión" value={next ? fdate(next.date) : '—'} sub={next?.title} />
        <Stat label="Balance del proyecto" value={eur(inc - exp)} tone={inc - exp >= 0 ? 'pos' : 'neg'} sub={`${eur(inc)} ingresos · ${eur(exp)} gastos`} />
        {clubs ? <Stat label="Clubes en cartera" value={cl.filter((c) => !['Descartado'].includes(c.status)).length} sub={`${cl.filter((c) => c.status === 'Cliente').length} clientes`} /> : <Stat label="Progreso" value={`${tasks.length ? Math.round(((tasks.length - open.length) / tasks.length) * 100) : 0}%`} />}
      </div>
      <Card title="Ficha del proyecto"><div className="grid g2">
        <label className="field"><span>Nombre</span><input className="input" value={p.name} onChange={(e) => upd({ name: e.target.value })} /></label>
        <div className="grid g2"><label className="field"><span>Icono</span><input className="input" value={p.emoji} onChange={(e) => upd({ emoji: e.target.value })} /></label><label className="field"><span>Estado</span><select className="sel" style={{ width: '100%' }} value={p.status} onChange={(e) => upd({ status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label></div>
        <label className="field" style={{ gridColumn: '1/-1' }}><span>Descripción / objetivo</span><textarea className="ta" value={p.desc || ''} onChange={(e) => upd({ desc: e.target.value })} /></label>
      </div></Card>
      <div className="grid g2">
        <Card title="Próximas tareas">{open.filter((x) => x.due).sort((a, b) => (a.due < b.due ? -1 : 1)).slice(0, 6).map((x) => <div key={x.id} className="item"><span style={{ flex: 1 }}>{x.task}</span><span className="tiny muted">{fdate(x.due)}</span></div>)}{!open.filter((x) => x.due).length && <div className="muted small">Sin fechas próximas.</div>}</Card>
        <Card title="Hitos"><RecordList storeKey={K(id, 'milestones')} titleField="name" sort={{ key: 'date', dir: 'asc' }} fields={[{ key: 'name', label: 'Hito' }, { key: 'date', label: 'Fecha', type: 'date' }, { key: 'done', label: 'Logrado', type: 'bool' }]} columns={['name', 'date', 'done']} addLabel="Hito" searchable={false} /></Card>
      </div>
    </div>
  );
}

function Finance({ id }: { id: string }) {
  const [meta, setMeta] = useStore<{ budget: number }>(K(id, 'finmeta'), { budget: 0 });
  return <RecordList storeKey={K(id, 'fin')} titleField="note" sort={{ key: 'date', dir: 'desc' }} title="Finanzas del proyecto"
    fields={[{ key: 'date', label: 'Fecha', type: 'date', def: 'today' }, { key: 'type', label: 'Tipo', type: 'select', options: ['Ingreso', 'Gasto'], def: 'Gasto' }, { key: 'category', label: 'Categoría', type: 'select', options: ['Ventas', 'Patrocinio', 'Servicios', 'Marketing', 'Producción', 'Viajes', 'Personal', 'Software', 'Legal', 'Otros'] }, { key: 'amount', label: 'Importe (€)', type: 'money' }, { key: 'note', label: 'Concepto' }, { key: 'doc', label: 'Factura / enlace', type: 'url' }]}
    columns={['date', 'type', 'category', 'amount', 'note', 'doc']} filters={['type', 'category']} addLabel="Movimiento"
    summary={(_, all) => { const i = sum(all.filter((r) => r.type === 'Ingreso').map((r) => r.amount)), g = sum(all.filter((r) => r.type === 'Gasto').map((r) => r.amount)); return (
      <div className="grid g4"><Stat label="Ingresos" value={eur(i)} /><Stat label="Gastos" value={eur(g)} /><Stat label="Balance" value={eur(i - g)} tone={i - g >= 0 ? 'pos' : 'neg'} />
        <div className="stat"><div className="l">Presupuesto</div><input className="input" type="number" style={{ marginTop: 6 }} value={meta.budget || ''} placeholder="€ total" onChange={(e) => setMeta({ budget: Number(e.target.value) })} />{meta.budget > 0 && <><div style={{ height: 8 }} /><Progress value={(g / meta.budget) * 100} /><div className="tiny muted">{Math.round((g / meta.budget) * 100)}% usado</div></>}</div></div>); }} />;
}

function Folders({ id }: { id: string }) {
  return (
    <div className="stack">
      <RecordList storeKey={K(id, 'folders')} titleField="name" title="Carpetas del proyecto" subtitle="Enlaces a Drive, rutas locales y otros espacios donde vive la documentación."
        fields={[{ key: 'name', label: 'Carpeta' }, { key: 'area', label: 'Área', type: 'select', options: ['Seguimiento', 'Contratos', 'Finanzas', 'Marketing', 'Legal', 'Reuniones', 'Material', 'Otros'] }, { key: 'kind', label: 'Dónde', type: 'select', options: ['Google Drive', 'Carpeta local', 'Notion', 'Otro'], def: 'Google Drive' }, { key: 'url', label: 'Enlace', type: 'url' }, { key: 'path', label: 'Ruta local (referencia)' }, { key: 'notes', label: 'Contenido', type: 'long' }]}
        columns={['name', 'area', 'kind', 'url', 'path']} filters={['area', 'kind']} addLabel="Añadir carpeta" />
      <RecordList storeKey={K(id, 'followup')} titleField="item" groupBy="status" title="Seguimiento" sort={{ key: 'due', dir: 'asc' }}
        fields={[{ key: 'item', label: 'Punto de seguimiento' }, { key: 'owner', label: 'Responsable' }, { key: 'due', label: 'Fecha', type: 'date' }, { key: 'status', label: 'Estado', type: 'select', options: ['Abierto', 'En curso', 'Cerrado'], def: 'Abierto' }, { key: 'notes', label: 'Notas', type: 'long' }]}
        columns={['item', 'owner', 'due', 'status']} addLabel="Punto" />
    </div>
  );
}

function ClubsOverview({ id }: { id: string }) {
  const [cl] = useStore<any[]>(K(id, 'clubs'), []); const t = today();
  const live = cl.filter((c) => !['Descartado'].includes(c.status));
  const countries = Array.from(new Set(live.map((c) => c.country).filter(Boolean))).sort() as string[];
  const overdue = cl.filter((c) => c.nextDate && c.nextDate <= t && !['Cliente', 'Descartado'].includes(c.status)).sort((a, b) => (a.nextDate < b.nextDate ? -1 : 1));
  return (
    <div className="stack">
      <div className="grid g4"><Stat label="Clubes totales" value={cl.length} /><Stat label="En conversación" value={cl.filter((c) => ['Contactado', 'Reunión agendada', 'Reunión hecha', 'Propuesta enviada', 'Negociación'].includes(c.status)).length} /><Stat label="Clientes" value={cl.filter((c) => c.status === 'Cliente').length} tone="pos" /><Stat label="Potencial abierto" value={eur(sum(live.filter((c) => c.status !== 'Cliente').map((c) => c.value)))} /></div>
      <Card title="Clasificación: nivel × fase del pipeline" pad={false}><div className="tw"><table className="t"><thead><tr><th>Nivel</th>{PIPE.map((s) => <th key={s}>{s}</th>)}<th>Total</th></tr></thead>
        <tbody>{[...TIERS, ''].map((tier) => { const rows = cl.filter((c) => (tier ? c.tier === tier : !TIERS.includes(c.tier))); if (!tier && !rows.length) return null; return <tr key={tier || 'x'} style={{ cursor: 'default' }}><td><b>{tier || 'Sin nivel'}</b></td>{PIPE.map((s) => <td key={s}>{rows.filter((c) => c.status === s).length || <span className="muted">·</span>}</td>)}<td><b>{rows.length}</b></td></tr>; })}</tbody></table></div></Card>
      <div className="grid g2">
        <Card title="Por país">{countries.length ? countries.map((c) => <div key={c} className="item"><span style={{ flex: 1 }}>{c}</span><Badge>{live.filter((x) => x.country === c).length} clubes</Badge></div>) : <div className="muted small">Añade el país a tus clubes para verlos agrupados.</div>}</Card>
        <Card title={`Siguientes acciones vencidas (${overdue.length})`}>{overdue.length ? overdue.slice(0, 8).map((c) => <div key={c.id} className="item"><span style={{ flex: 1 }}><b>{c.name}</b> — {c.next || 'sin acción definida'}</span><span className="tiny" style={{ color: 'var(--danger)' }}>{fdate(c.nextDate)}</span></div>) : <div className="muted small">Todo al día ✓</div>}</Card>
      </div>
    </div>
  );
}

function Clubs({ id }: { id: string }) {
  return <RecordList storeKey={K(id, 'clubs')} titleField="name" groupBy="status" defaultView="table" sort={{ key: 'nextDate', dir: 'asc' }} title="CRM de clubes" subtitle="Clasifica cada club por nivel, fase, país y deporte. Arrastra las tarjetas en la vista Tablero para avanzar de fase."
    fields={[
      { key: 'name', label: 'Club' }, { key: 'country', label: 'País' }, { key: 'city', label: 'Ciudad' }, { key: 'sport', label: 'Deporte' }, { key: 'league', label: 'Liga / categoría' },
      { key: 'tier', label: 'Nivel', type: 'select', options: TIERS }, { key: 'status', label: 'Fase', type: 'select', options: PIPE, def: 'Por investigar' }, { key: 'priority', label: 'Prioridad', type: 'rating' },
      { key: 'contact', label: 'Contacto' }, { key: 'role', label: 'Cargo' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Teléfono' }, { key: 'linkedin', label: 'LinkedIn / web', type: 'url' },
      { key: 'source', label: 'Origen', type: 'select', options: ['Email en frío', 'LinkedIn', 'Referido', 'Evento', 'Entrante', 'Otro'] }, { key: 'last', label: 'Último contacto', type: 'date' },
      { key: 'next', label: 'Siguiente acción' }, { key: 'nextDate', label: 'Fecha siguiente acción', type: 'date' }, { key: 'value', label: 'Valor potencial (€)', type: 'money' }, { key: 'notes', label: 'Notas', type: 'long' },
    ]}
    columns={['name', 'country', 'tier', 'status', 'contact', 'nextDate']} cardFields={['tier', 'country', 'next']} filters={['tier', 'status', 'country', 'sport', 'source']} addLabel="Nuevo club"
    modalExtra={(d) => d.nextDate ? <a className="small" href={gcalLink(`${d.next || 'Seguimiento'} — ${d.name}`, d.nextDate)} target="_blank" rel="noopener noreferrer">Añadir siguiente acción a Google Calendar ↗</a> : null} />;
}

function ProjectView() {
  const id = useSearchParams().get('id') || '';
  const [ps] = useStore<any[]>('projects:index', PROJECT_SEED);
  const p = ps.find((x) => x.id === id);
  if (!p) return <div className="empty">Proyecto no encontrado. <Link href="/projects">Volver</Link></div>;
  const clubs = p.template === 'Con CRM de clubes';
  const tabs = [
    { id: 'sum', label: 'Resumen', node: <Summary id={id} clubs={clubs} /> },
    ...(clubs ? [{ id: 'clubs', label: 'Clubes (CRM)', node: <Clubs id={id} /> }, { id: 'class', label: 'Clasificación', node: <ClubsOverview id={id} /> }] : []),
    { id: 'tasks', label: 'Tareas', node: <RecordList storeKey={K(id, 'tasks')} titleField="task" groupBy="status" defaultView="board" sort={{ key: 'due', dir: 'asc' }} fields={[{ key: 'task', label: 'Tarea' }, { key: 'owner', label: 'Responsable' }, ...(clubs ? [{ key: 'club', label: 'Club relacionado' }] : []), { key: 'priority', label: 'Prioridad', type: 'select' as const, options: ['Alta', 'Media', 'Baja'], def: 'Media' }, { key: 'due', label: 'Fecha límite', type: 'date' as const }, { key: 'status', label: 'Estado', type: 'select' as const, options: ['Por hacer', 'En curso', 'Bloqueado', 'Hecho'], def: 'Por hacer' }, { key: 'notes', label: 'Notas', type: 'long' as const }]} columns={['task', 'owner', 'priority', 'due', 'status']} cardFields={['due', 'priority']} filters={['priority', 'status']} addLabel="Nueva tarea" /> },
    { id: 'cal', label: 'Calendario', node: <div className="stack"><Planner storeKey={K(id, 'cal')} mode="month" /><Planner storeKey={K(id, 'cal')} mode="week" /></div> },
    { id: 'meet', label: 'Reuniones', node: <RecordList storeKey={K(id, 'meetings')} titleField="title" sort={{ key: 'date', dir: 'desc' }} fields={[{ key: 'title', label: 'Reunión' }, { key: 'date', label: 'Fecha', type: 'date', def: 'today' }, { key: 'time', label: 'Hora', type: 'time' }, { key: 'with', label: clubs ? 'Con (club / persona)' : 'Con' }, { key: 'kind', label: 'Tipo', type: 'select', options: ['Interna', 'Seguimiento', 'Comercial', 'Presentación', 'Otra'] }, { key: 'agenda', label: 'Agenda', type: 'long' }, { key: 'minutes', label: 'Acta / notas', type: 'long' }, { key: 'next', label: 'Próximos pasos', type: 'long' }]} columns={['date', 'time', 'title', 'with', 'kind']} filters={['kind']} addLabel="Nueva reunión" modalExtra={(d) => d.date ? <a className="small" href={gcalLink(d.title || 'Reunión', d.date, d.time, d.agenda)} target="_blank" rel="noopener noreferrer">Añadir a Google Calendar ↗</a> : null} /> },
    { id: 'fin', label: 'Finanzas', node: <Finance id={id} /> },
    { id: 'folders', label: 'Carpetas y seguimiento', node: <Folders id={id} /> },
    { id: 'notes', label: 'Notas', node: <NotesPane storeKey={K(id, 'notes')} label="Nota" /> },
  ];
  return (
    <>
      <PageHead n={`08 · Proyecto`} title={`${p.emoji} ${p.name}`} sub={p.desc || p.category} right={<><Badge>{p.status}</Badge><Link className="btn sm" href="/projects">← Proyectos</Link></>} />
      <Tabs tabs={tabs} />
    </>
  );
}

// El id va en ?id= (sin segmento dinámico) por el bucle de Vercel con [param] + middleware.
export default function ProjectPage() {
  return <Suspense fallback={null}><ProjectView /></Suspense>;
}
