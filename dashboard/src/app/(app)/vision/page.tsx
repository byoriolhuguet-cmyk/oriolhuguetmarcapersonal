'use client';
import { useStore } from '@/lib/store';
import { eur, sum } from '@/lib/util';
import { PageHead, Tabs, Card, NoteBox, Stat } from '@/components/ui';
import RecordList from '@/components/RecordList';
import { Donut, Radar, LineChart } from '@/components/charts';
import { useState } from 'react';

const AREAS = ['Salud', 'Dinero', 'Carrera', 'Relaciones', 'Aprendizaje', 'Ocio', 'Entorno', 'Propósito'];
const STATUS = ['Idea', 'En marcha', 'Logrado', 'Aparcado'];
const AREA_SEED = AREAS.map((a, i) => ({ id: 'a' + i, _c: 100 - i, area: a, score: 5, goal: '', actions: '' }));

function Areas() {
  const [rows] = useStore<any[]>('vis:areas', AREA_SEED);
  return (
    <div className="grid g2">
      <Card title="Rueda de la vida"><Radar data={rows.map((r) => ({ label: r.area, value: Number(r.score) || 0 }))} /></Card>
      <Card><RecordList storeKey="vis:areas" seed={AREA_SEED} titleField="area" sort={{ key: 'area', dir: 'asc' }} fields={[{ key: 'area', label: 'Área' }, { key: 'score', label: 'Puntuación (1-10)', type: 'number' }, { key: 'goal', label: 'Dónde quiero estar', type: 'long' }, { key: 'actions', label: 'Acciones clave', type: 'long' }]} columns={['area', 'score', 'goal']} addLabel="Añadir área" /></Card>
    </div>
  );
}
function Income() {
  return (
    <RecordList storeKey="vis:income" titleField="source" title="Estructura de ingresos" subtitle="Mapa de tus fuentes de ingreso: qué tienes hoy y hacia dónde vas."
      fields={[{ key: 'source', label: 'Fuente' }, { key: 'type', label: 'Tipo', type: 'select', options: ['Activo (trabajo)', 'Negocio propio', 'Pasivo', 'Capital / inversión'] }, { key: 'now', label: '€/mes hoy', type: 'money' }, { key: 'target', label: '€/mes objetivo', type: 'money' }, { key: 'status', label: 'Estado', type: 'select', options: ['Actual', 'En construcción', 'Idea'] }, { key: 'plan', label: 'Plan para hacerla crecer', type: 'long' }]}
      columns={['source', 'type', 'now', 'target', 'status']} groupBy="type" filters={['status']}
      summary={(rows) => {
        const by = (k: string) => Object.entries(rows.reduce((a: any, r) => ({ ...a, [r.type || 'Sin tipo']: (a[r.type || 'Sin tipo'] || 0) + (Number(r[k]) || 0) }), {})).map(([label, value]) => ({ label, value: value as number }));
        const now = sum(rows.map((r) => r.now)), tg = sum(rows.map((r) => r.target)); const pas = sum(rows.filter((r) => /Pasivo|Capital/.test(r.type || '')).map((r) => r.now));
        return (<div className="grid g3"><Card title="Hoy"><Donut data={by('now')} /></Card><Card title="Objetivo"><Donut data={by('target')} /></Card>
          <div className="stack"><Stat label="Ingresos/mes hoy" value={eur(now)} sub={`Objetivo ${eur(tg)}`} /><Stat label="% pasivo + capital" value={`${now ? Math.round((pas / now) * 100) : 0}%`} /></div></div>);
      }} />
  );
}
function Results() {
  const [rows] = useStore<any[]>('vis:results', []); const [m, setM] = useState('');
  const metrics = Array.from(new Set(rows.map((r) => r.metric).filter(Boolean))) as string[];
  const cur = m || metrics[0]; const series = rows.filter((r) => r.metric === cur).sort((a, b) => (a.date < b.date ? -1 : 1)).map((r) => ({ x: r.date, y: Number(r.value) || 0 }));
  return (
    <div className="stack">
      {metrics.length > 0 && <Card title={<>Evolución · <select className="sel" value={cur} onChange={(e) => setM(e.target.value)}>{metrics.map((x) => <option key={x}>{x}</option>)}</select></>}><LineChart data={series} /></Card>}
      <RecordList storeKey="vis:results" titleField="metric" sort={{ key: 'date', dir: 'desc' }} title="Registro de resultados" subtitle="Anota métricas clave (ingresos, peso, clientes…) y mira su tendencia."
        fields={[{ key: 'date', label: 'Fecha', type: 'date', def: 'today' }, { key: 'metric', label: 'Métrica' }, { key: 'value', label: 'Valor', type: 'number' }, { key: 'target', label: 'Objetivo', type: 'number' }, { key: 'note', label: 'Nota', type: 'long' }]} columns={['date', 'metric', 'value', 'target', 'note']} filters={['metric']} />
    </div>
  );
}

export default function Vision() {
  return (
    <>
      <PageHead n="02" title="Vision & Goals" sub="Hacia dónde voy y cómo lo mido." />
      <Tabs tabs={[
        { id: 'vision', label: 'Life vision', node: <div className="grid g2"><NoteBox storeKey="vis:text:vision" label="Mi visión de vida (5-10 años)" rows={10} placeholder="¿Cómo es tu vida cuando todo va bien?" /><div className="stack"><NoteBox storeKey="vis:text:values" label="Valores y principios" rows={4} /><NoteBox storeKey="vis:text:day" label="Mi día ideal" rows={4} /></div></div> },
        { id: 'hor', label: '1 · 3 · 5 · 10 años', node: <RecordList storeKey="vis:horizon" titleField="goal" groupBy="horizon" defaultView="board" sort={{ key: '_c', dir: 'asc' }} fields={[{ key: 'horizon', label: 'Horizonte', type: 'select', options: ['1 año', '3 años', '5 años', '10 años'], def: '1 año' }, { key: 'goal', label: 'Objetivo' }, { key: 'area', label: 'Área', type: 'select', options: AREAS }, { key: 'progress', label: 'Progreso', type: 'percent' }, { key: 'status', label: 'Estado', type: 'select', options: STATUS, def: 'Idea' }, { key: 'why', label: 'Por qué', type: 'long' }]} columns={['horizon', 'goal', 'area', 'progress', 'status']} filters={['area', 'status']} addLabel="Nuevo objetivo" /> },
        { id: 'ann', label: 'Anuales', node: <RecordList storeKey="vis:annual" titleField="objective" groupBy="status" fields={[{ key: 'objective', label: 'Objetivo' }, { key: 'year', label: 'Año', type: 'number', def: new Date().getFullYear() }, { key: 'area', label: 'Área', type: 'select', options: AREAS }, { key: 'progress', label: 'Progreso', type: 'percent' }, { key: 'status', label: 'Estado', type: 'select', options: STATUS, def: 'En marcha' }, { key: 'notes', label: 'Notas', type: 'long' }]} columns={['objective', 'year', 'area', 'progress', 'status']} filters={['area', 'status']} addLabel="Objetivo anual" /> },
        { id: 'q', label: 'Trimestrales', node: <RecordList storeKey="vis:quarter" titleField="objective" groupBy="quarter" sort={{ key: '_c', dir: 'asc' }} fields={[{ key: 'objective', label: 'Objetivo (O)' }, { key: 'quarter', label: 'Trimestre', type: 'select', options: ['Q1', 'Q2', 'Q3', 'Q4'] }, { key: 'year', label: 'Año', type: 'number', def: new Date().getFullYear() }, { key: 'kr', label: 'Resultados clave (KR)', type: 'long' }, { key: 'progress', label: 'Progreso', type: 'percent' }, { key: 'status', label: 'Estado', type: 'select', options: STATUS, def: 'En marcha' }]} columns={['objective', 'quarter', 'year', 'progress', 'status']} filters={['quarter', 'status']} addLabel="Objetivo trimestral" /> },
        { id: 'areas', label: 'Áreas de vida', node: <Areas /> },
        { id: 'res', label: 'Seguimiento', node: <Results /> },
        { id: 'inc', label: 'Estructura de ingresos', node: <Income /> },
      ]} />
    </>
  );
}
