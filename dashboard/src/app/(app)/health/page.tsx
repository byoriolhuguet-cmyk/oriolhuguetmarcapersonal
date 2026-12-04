'use client';
import { useStore } from '@/lib/store';
import { today, addDays, sum, num } from '@/lib/util';
import { PageHead, Tabs, Card, Stat } from '@/components/ui';
import RecordList from '@/components/RecordList';
import HabitTracker from '@/components/Habit';
import { LineChart } from '@/components/charts';

const byDate = (rows: any[], k: string) => [...rows].filter((r) => r.date && r[k] !== '' && r[k] !== undefined).sort((a, b) => (a.date < b.date ? -1 : 1)).map((r) => ({ x: r.date, y: Number(r[k]) }));

function Overview() {
  const [m] = useStore<any[]>('hf:measures', []); const [w] = useStore<any[]>('hf:workouts', []); const [s] = useStore<any[]>('hf:sleep', []); const [n] = useStore<any[]>('hf:nutrition', []);
  const t = today(); const wt = byDate(m, 'weight'); const sl = s.filter((x) => x.date >= addDays(t, -6)); const kc = n.filter((x) => x.date === t);
  return (
    <div className="stack">
      <div className="grid g4">
        <Stat label="Peso actual" value={wt.length ? `${wt[wt.length - 1].y} kg` : '—'} sub={wt.length > 1 ? `${(wt[wt.length - 1].y - wt[0].y).toFixed(1)} kg desde el inicio` : ''} />
        <Stat label="Entrenos (7 días)" value={w.filter((x) => x.date >= addDays(t, -6)).length} />
        <Stat label="Sueño medio (7 días)" value={sl.length ? `${(sum(sl.map((x) => x.hours)) / sl.length).toFixed(1)} h` : '—'} />
        <Stat label="Kcal hoy" value={num(sum(kc.map((x) => x.kcal)))} sub={`${num(sum(kc.map((x) => x.protein)))} g proteína`} />
      </div>
      <div className="grid g2"><Card title="Peso"><LineChart data={wt} fmt={(v) => `${v.toFixed(1)}`} /></Card><Card title="Sueño (horas)"><LineChart data={byDate(s, 'hours')} color="var(--sky)" /></Card></div>
    </div>
  );
}

export default function Health() {
  return (
    <>
      <PageHead n="05" title="Health & Fitness" sub="Entreno, cuerpo, nutrición, sueño y hábitos." />
      <Tabs tabs={[
        { id: 'ov', label: 'Resumen', node: <Overview /> },
        { id: 'wk', label: 'Entrenamientos', node: <RecordList storeKey="hf:workouts" titleField="focus" sort={{ key: 'date', dir: 'desc' }} fields={[{ key: 'date', label: 'Fecha', type: 'date', def: 'today' }, { key: 'type', label: 'Tipo', type: 'select', options: ['Fuerza', 'Cardio', 'Deporte', 'Movilidad', 'Otro'] }, { key: 'focus', label: 'Sesión / foco' }, { key: 'duration', label: 'Duración (min)', type: 'number' }, { key: 'intensity', label: 'Intensidad', type: 'rating' }, { key: 'notes', label: 'Notas', type: 'long' }]} columns={['date', 'type', 'focus', 'duration', 'intensity']} filters={['type']} addLabel="Entrenamiento" /> },
        { id: 'pr', label: 'Progreso físico', node: <RecordList storeKey="hf:prs" titleField="exercise" sort={{ key: 'date', dir: 'desc' }} title="Marcas y rendimiento" fields={[{ key: 'date', label: 'Fecha', type: 'date', def: 'today' }, { key: 'exercise', label: 'Ejercicio / prueba' }, { key: 'value', label: 'Marca', type: 'number' }, { key: 'unit', label: 'Unidad', type: 'select', options: ['kg', 'reps', 'min', 's', 'km', 'm'] }, { key: 'photo', label: 'Foto / enlace', type: 'url' }, { key: 'notes', label: 'Notas', type: 'long' }]} columns={['date', 'exercise', 'value', 'unit', 'photo']} filters={['exercise']} addLabel="Nueva marca" /> },
        { id: 'nut', label: 'Nutrición', node: <RecordList storeKey="hf:nutrition" titleField="meal" sort={{ key: 'date', dir: 'desc' }} fields={[{ key: 'date', label: 'Fecha', type: 'date', def: 'today' }, { key: 'slot', label: 'Comida', type: 'select', options: ['Desayuno', 'Comida', 'Merienda', 'Cena', 'Snack'] }, { key: 'meal', label: 'Qué comí' }, { key: 'kcal', label: 'Kcal', type: 'number' }, { key: 'protein', label: 'Proteína (g)', type: 'number' }, { key: 'carbs', label: 'Hidratos (g)', type: 'number' }, { key: 'fat', label: 'Grasa (g)', type: 'number' }]} columns={['date', 'slot', 'meal', 'kcal', 'protein']} filters={['slot']} addLabel="Comida" summary={(rows) => { const t = rows.filter((r) => r.date === today()); return <div className="grid g4"><Stat label="Kcal hoy" value={num(sum(t.map((r) => r.kcal)))} /><Stat label="Proteína" value={`${num(sum(t.map((r) => r.protein)))} g`} /><Stat label="Hidratos" value={`${num(sum(t.map((r) => r.carbs)))} g`} /><Stat label="Grasa" value={`${num(sum(t.map((r) => r.fat)))} g`} /></div>; }} /> },
        { id: 'me', label: 'Peso y medidas', node: <MeasuresTab /> },
        { id: 'sl', label: 'Sueño', node: <RecordList storeKey="hf:sleep" titleField="date" sort={{ key: 'date', dir: 'desc' }} fields={[{ key: 'date', label: 'Fecha', type: 'date', def: 'today' }, { key: 'hours', label: 'Horas', type: 'number' }, { key: 'quality', label: 'Calidad', type: 'rating' }, { key: 'bed', label: 'Me acosté', type: 'time' }, { key: 'wake', label: 'Me levanté', type: 'time' }, { key: 'notes', label: 'Notas', type: 'long' }]} columns={['date', 'hours', 'quality', 'bed', 'wake']} addLabel="Registrar noche" /> },
        { id: 'hab', label: 'Hábitos saludables', node: <HabitTracker storeKey="hf:habits" title="Hábitos saludables" /> },
      ]} />
    </>
  );
}
function MeasuresTab() {
  const [m] = useStore<any[]>('hf:measures', []);
  return (
    <div className="stack">
      <div className="grid g2"><Card title="Peso (kg)"><LineChart data={byDate(m, 'weight')} /></Card><Card title="Cintura (cm)"><LineChart data={byDate(m, 'waist')} color="var(--olive)" /></Card></div>
      <RecordList storeKey="hf:measures" titleField="date" sort={{ key: 'date', dir: 'desc' }} fields={[{ key: 'date', label: 'Fecha', type: 'date', def: 'today' }, { key: 'weight', label: 'Peso (kg)', type: 'number' }, { key: 'fat', label: '% grasa', type: 'number' }, { key: 'waist', label: 'Cintura (cm)', type: 'number' }, { key: 'chest', label: 'Pecho (cm)', type: 'number' }, { key: 'arm', label: 'Brazo (cm)', type: 'number' }, { key: 'thigh', label: 'Muslo (cm)', type: 'number' }]} columns={['date', 'weight', 'fat', 'waist', 'chest', 'arm', 'thigh']} addLabel="Nueva medición" />
    </div>
  );
}
