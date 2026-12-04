'use client';
import { PageHead, Tabs, Badge } from '@/components/ui';
import RecordList, { FieldT } from '@/components/RecordList';
import { daysBetween, today, nextAnnual, fdate } from '@/lib/util';

const PF: FieldT[] = [
  { key: 'name', label: 'Nombre' }, { key: 'category', label: 'Relación', type: 'select', options: ['Familia', 'Amigos', 'Pareja', 'Otros'], def: 'Amigos' },
  { key: 'detail', label: 'Detalle (parentesco, cómo nos conocimos…)' }, { key: 'last', label: 'Último contacto', type: 'date' },
  { key: 'every', label: 'Contactar cada (días)', type: 'number' }, { key: 'keep', label: 'Mantener en contacto', type: 'bool' }, { key: 'notes', label: 'Notas / ideas de regalo', type: 'long' },
];
const due = (r: any) => { if (!r.last || !r.every) return null; return Number(r.every) - daysBetween(r.last, today()); };
const dueCol = { label: 'Toca contactar', render: (r: any) => { const d = due(r); return d === null ? <span className="muted">—</span> : d <= 0 ? <Badge i={2}>hace {-d} d de retraso</Badge> : <span className="muted">en {d} d</span>; } };

export default function Relationships() {
  const tab = (cat: string, label: string) => ({ id: cat, label, node: <RecordList storeKey="rel:people" titleField="name" fields={PF} fixed={{ category: cat }} columns={['name', 'detail', 'last', 'keep']} extraCols={[dueCol]} addLabel="Añadir persona" /> });
  return (
    <>
      <PageHead n="09" title="Relationships" sub="Las personas importantes y cómo cuidarlas." />
      <Tabs tabs={[
        tab('Familia', 'Familia'), tab('Amigos', 'Amigos'), tab('Pareja', 'Pareja'),
        { id: 'dates', label: 'Fechas importantes', node: <RecordList storeKey="rel:dates" titleField="name" sort={{ key: 'date', dir: 'asc' }} fields={[{ key: 'name', label: 'Qué / quién' }, { key: 'date', label: 'Fecha', type: 'date', def: 'today' }, { key: 'kind', label: 'Tipo', type: 'select', options: ['Cumpleaños', 'Aniversario', 'Evento', 'Otro'] }, { key: 'yearly', label: 'Se repite cada año', type: 'bool', def: true }, { key: 'notes', label: 'Notas', type: 'long' }]} columns={['name', 'date', 'kind']} extraCols={[{ label: 'Próxima', render: (r) => { if (!r.date) return '—'; const n = r.yearly ? nextAnnual(r.date) : { date: r.date, days: daysBetween(today(), r.date) }; return <span>{fdate(n.date)} · {n.days === 0 ? '¡hoy!' : n.days < 0 ? 'pasada' : `en ${n.days} d`}</span>; } }]} addLabel="Nueva fecha" /> },
        { id: 'keep', label: 'Mantener en contacto', node: <RecordList storeKey="rel:people" titleField="name" fields={PF} fixed={{ keep: true }} columns={['name', 'category', 'last', 'every']} sort={{ key: 'last', dir: 'asc' }} extraCols={[dueCol]} addLabel="Añadir persona" emptyText="Marca “Mantener en contacto” en cualquier persona para verla aquí." /> },
      ]} />
    </>
  );
}
