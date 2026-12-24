'use client';
import GAgenda from '@/components/GAgenda';
import { useStore } from '@/lib/store';
import { PageHead, Tabs, Card, Btn } from '@/components/ui';
import Planner from '@/components/Planner';
import HabitTracker from '@/components/Habit';
import RecordList from '@/components/RecordList';
import { today } from '@/lib/util';

export default function Planning() {
  return (
    <>
      <PageHead n="03" title="Agenda" sub="Calendario, planners, hábitos y rutinas." />
      <Tabs tabs={[
        { id: 'cal', label: 'Calendario', node: <GAgenda /> },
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
