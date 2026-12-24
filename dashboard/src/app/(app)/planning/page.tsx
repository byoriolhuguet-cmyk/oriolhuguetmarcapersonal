'use client';
import { useStore } from '@/lib/store';
import { PageHead, Tabs, Card, Btn } from '@/components/ui';
import Planner from '@/components/Planner';
import HabitTracker from '@/components/Habit';
import RecordList from '@/components/RecordList';
import { today } from '@/lib/util';

function CalendarEmbed() {
  const [cfg, setCfg] = useStore<{ id: string }>('plan:cal', { id: '' });
  const src = cfg.id ? `https://calendar.google.com/calendar/embed?src=${encodeURIComponent(cfg.id)}&ctz=Europe%2FMadrid&mode=WEEK&showTitle=0&showPrint=0&wkst=2` : '';
  return (
    <div className="stack">
      <Card title="Google Calendar" action={<a className="btn sm" href="https://calendar.google.com" target="_blank" rel="noopener noreferrer">Abrir ↗</a>}>
        <div className="row"><input className="input" style={{ maxWidth: 360 }} placeholder="Tu email de Google (o ID del calendario)" value={cfg.id} onChange={(e) => setCfg({ id: e.target.value.trim() })} />
          <span className="muted small">Se muestra tu calendario real (debes tener la sesión de Google abierta en este navegador). Cada tarea del planner tiene un icono de calendario para enviarla a tu calendario.</span></div>
      </Card>
      {src ? <iframe title="Google Calendar" src={src} style={{ border: 0, width: '100%', height: 680, borderRadius: 14, background: '#fff' }} /> : <Card><div className="empty">Introduce tu email de Google arriba para ver el calendario aquí.</div></Card>}
    </div>
  );
}

export default function Planning() {
  return (
    <>
      <PageHead n="03" title="Agenda" sub="Calendario, planners, hábitos y rutinas." />
      <Tabs tabs={[
        { id: 'cal', label: 'Calendario', node: <CalendarEmbed /> },
        { id: 'day', label: 'Diario', node: <Planner storeKey="plan:items" mode="day" /> },
        { id: 'week', label: 'Semanal', node: <Planner storeKey="plan:items" mode="week" /> },
        { id: 'month', label: 'Mensual', node: <Planner storeKey="plan:items" mode="month" /> },
        { id: 'habits', label: 'Hábitos', node: <HabitTracker storeKey="plan:habits" /> },
        { id: 'todo', label: 'Tareas', node: <RecordList storeKey="plan:todo" titleField="task" groupBy="status" defaultView="board" sort={{ key: 'due', dir: 'asc' }} fields={[{ key: 'task', label: 'Tarea' }, { key: 'area', label: 'Área', type: 'select', options: ['Personal', 'Universidad', 'Recomed', 'Play Balor', 'Finanzas', 'Salud', 'Otros'] }, { key: 'priority', label: 'Prioridad', type: 'select', options: ['Alta', 'Media', 'Baja'], def: 'Media' }, { key: 'due', label: 'Fecha límite', type: 'date' }, { key: 'status', label: 'Estado', type: 'select', options: ['Por hacer', 'En curso', 'Hecho'], def: 'Por hacer' }, { key: 'notes', label: 'Notas', type: 'long' }]} columns={['task', 'area', 'priority', 'due', 'status']} filters={['area', 'priority', 'status']} addLabel="Nueva tarea" /> },
        { id: 'routines', label: 'Rutinas', node: <RecordList storeKey="plan:routines" titleField="name" groupBy="moment" fields={[{ key: 'name', label: 'Rutina' }, { key: 'moment', label: 'Momento', type: 'select', options: ['Mañana', 'Tarde', 'Noche', 'Semanal'] }, { key: 'duration', label: 'Duración (min)', type: 'number' }, { key: 'steps', label: 'Pasos', type: 'long' }, { key: 'active', label: 'Activa', type: 'bool', def: true }]} columns={['name', 'moment', 'duration', 'active']} addLabel="Nueva rutina" /> },
      ]} />
    </>
  );
}
