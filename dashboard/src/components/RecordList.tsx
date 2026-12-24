'use client';
import { ReactNode, useState } from 'react';
import { useStore } from '@/lib/store';
import { uid, eur, num, fdateY, today, safeUrl } from '@/lib/util';
import { Modal, Btn, Badge, Progress, Stars, Empty } from './ui';

export type FieldT = {
  key: string; label: string;
  type?: 'text' | 'long' | 'number' | 'money' | 'date' | 'time' | 'select' | 'url' | 'bool' | 'percent' | 'rating';
  options?: string[]; def?: any; placeholder?: string; full?: boolean;
};
export type Row = { id: string; _c?: number; [k: string]: any };
type Props = {
  storeKey: string; title?: ReactNode; subtitle?: ReactNode; fields: FieldT[]; seed?: Row[];
  titleField?: string; cardFields?: string[]; columns?: string[]; groupBy?: string; defaultView?: 'table' | 'board';
  filters?: string[]; sort?: { key: string; dir: 'asc' | 'desc' }; fixed?: Record<string, any>;
  summary?: (rows: Row[], all: Row[]) => ReactNode; extraCols?: { label: string; render: (r: Row) => ReactNode }[];
  modalExtra?: (draft: Row) => ReactNode; addLabel?: string; emptyText?: string; searchable?: boolean; className?: string;
};

function fmtCell(f: FieldT, r: Row, o: { toggle: () => void; idx: number }) {
  const v = r[f.key];
  if (f.type === 'bool') return <input type="checkbox" checked={!!v} onClick={(e) => e.stopPropagation()} onChange={o.toggle} />;
  if (v === undefined || v === null || v === '') return <span className="muted">—</span>;
  switch (f.type) {
    case 'money': return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{eur(v, Math.abs(v) < 100 ? 2 : 0)}</span>;
    case 'number': return <span>{num(v, 2)}{f.placeholder === 'unit' ? '' : ''}</span>;
    case 'date': return fdateY(v);
    case 'percent': return <div style={{ minWidth: 90 }}><Progress value={v} /><span className="tiny muted">{Math.round(v)}%</span></div>;
    case 'rating': return <Stars value={v} />;
    case 'select': return <Badge i={Math.max(0, (f.options || []).indexOf(v))}>{v}</Badge>;
    case 'url': { const u = safeUrl(v); return u ? <a href={u} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>abrir ↗</a> : <span className="muted">{v}</span>; }
    default: return <span title={String(v)}>{String(v)}</span>;
  }
}
const cmp = (a: any, b: any) => (a === b ? 0 : a === undefined || a === '' || a === null ? 1 : b === undefined || b === '' || b === null ? -1 : a > b ? 1 : -1);

export default function RecordList(p: Props) {
  const [all, setAll] = useStore<Row[]>(p.storeKey, p.seed || []);
  const fixed = p.fixed || {};
  const F = (k: string) => p.fields.find((f) => f.key === k)!;
  const titleKey = p.titleField || p.fields[0].key;
  const [view, setView] = useState<'table' | 'board'>(p.defaultView || 'table');
  const [q, setQ] = useState(''); const [flt, setFlt] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Row | null>(null); const [isNew, setIsNew] = useState(false);
  const [over, setOver] = useState('');

  const rows = all.filter((r) => Object.entries(fixed).every(([k, v]) => r[k] === v));
  const needle = q.trim().toLowerCase();
  let list = rows.filter((r) => (!needle || Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(needle))) &&
    Object.entries(flt).every(([k, v]) => !v || String(r[k] ?? '') === v));
  const sk = p.sort?.key || '_c', sd = p.sort ? (p.sort.dir === 'asc' ? 1 : -1) : -1;
  list = [...list].sort((a, b) => cmp(a[sk], b[sk]) * sd);

  const open = (r?: Row) => {
    if (r) { setDraft({ ...r }); setIsNew(false); return; }
    const d: Row = { id: uid(), _c: Date.now(), ...fixed };
    p.fields.forEach((f) => { if (d[f.key] === undefined) d[f.key] = f.def === 'today' ? today() : f.def ?? (f.type === 'bool' ? false : ''); });
    setDraft(d); setIsNew(true);
  };
  // Guarda el día en que algo pasa a «Hecho» (para el resumen semanal de Inicio)
  const stamp = (prev: Row | undefined, next: Row): Row => {
    if (next.status === 'Hecho' && prev?.status !== 'Hecho') return { ...next, doneAt: today() };
    if (next.status !== undefined && next.status !== 'Hecho' && next.doneAt) { const { doneAt, ...rest } = next; return rest as Row; }
    return next;
  };
  const save = () => {
    if (!draft || !String(draft[titleKey] ?? '').trim()) return;
    setAll((a) => (isNew ? [stamp(undefined, draft), ...a] : a.map((r) => (r.id === draft.id ? stamp(r, draft) : r)))); setDraft(null);
  };
  const del = () => { if (draft && confirm('¿Eliminar este registro?')) { setAll((a) => a.filter((r) => r.id !== draft.id)); setDraft(null); } };
  const patch = (id: string, ch: Partial<Row>) => setAll((a) => a.map((r) => (r.id === id ? stamp(r, { ...r, ...ch } as Row) : r)));
  const optsFor = (k: string) => { const f = F(k); return f.options || Array.from(new Set(rows.map((r) => r[k]).filter(Boolean))).sort() as string[]; };
  const cols = (p.columns || p.fields.slice(0, 5).map((f) => f.key)).map(F).filter(Boolean);
  const gb = p.groupBy ? F(p.groupBy) : null;
  const cardKeys = p.cardFields || cols.map((c) => c.key).filter((k) => k !== titleKey && k !== p.groupBy).slice(0, 3);

  const set = (k: string, v: any) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const input = (f: FieldT) => {
    const v = draft![f.key];
    switch (f.type) {
      case 'long': return <textarea className="ta" rows={4} value={v ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />;
      case 'select': return <select className="sel" style={{ width: '100%' }} value={v ?? ''} onChange={(e) => set(f.key, e.target.value)}><option value="">—</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>;
      case 'bool': return <label className="row"><input type="checkbox" checked={!!v} onChange={(e) => set(f.key, e.target.checked)} /> Sí</label>;
      case 'rating': return <Stars value={v || 0} onChange={(n) => set(f.key, n)} />;
      case 'number': case 'money': case 'percent': return <input className="input" type="number" step="any" value={v ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value === '' ? '' : Number(e.target.value))} />;
      default: return <input className="input" type={f.type === 'date' ? 'date' : f.type === 'time' ? 'time' : f.type === 'url' ? 'url' : 'text'} value={v ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />;
    }
  };
  const filterKeys = p.filters || [];
  return (
    <div className={p.className}>
      {(p.title || p.subtitle) && <div style={{ marginBottom: 10 }}>{p.title && <h3 style={{ fontSize: 19 }}>{p.title}</h3>}{p.subtitle && <div className="muted small">{p.subtitle}</div>}</div>}
      {p.summary && <div style={{ marginBottom: 12 }}>{p.summary(list, rows)}</div>}
      <div className="toolbar">
        {p.searchable !== false && rows.length > 4 && <input className="input" style={{ maxWidth: 220 }} placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />}
        {filterKeys.map((k) => (
          <select key={k} className="sel" value={flt[k] || ''} onChange={(e) => setFlt({ ...flt, [k]: e.target.value })}>
            <option value="">{F(k).label}: todos</option>{optsFor(k).map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
        <span className="grow" />
        {gb && <div className="seg"><button className={view === 'table' ? 'on' : ''} onClick={() => setView('table')}>Tabla</button><button className={view === 'board' ? 'on' : ''} onClick={() => setView('board')}>Tablero</button></div>}
        <Btn variant="primary" onClick={() => open()}>+ {p.addLabel || 'Añadir'}</Btn>
      </div>

      {list.length === 0 ? <Empty action={rows.length === 0 ? <Btn variant="primary" onClick={() => open()}>+ {p.addLabel || 'Añadir'}</Btn> : undefined}>{rows.length ? 'Ningún resultado con estos filtros.' : (p.emptyText || 'Aún está vacío. Añade el primero y lo verás aquí.')}</Empty> : view === 'board' && gb ? (
        <div className="board">
          {[...(gb.options || []), ''].filter((o, i, a) => o || list.some((r) => !a.includes(r[gb.key]) || !r[gb.key])).map((o) => {
            const known = gb.options || [];
            const items = list.filter((r) => (o ? r[gb.key] === o : !known.includes(r[gb.key])));
            return (
              <div key={o || 'none'} className={`col ${over === o ? 'over' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setOver(o); }} onDragLeave={() => setOver('')}
                onDrop={(e) => { e.preventDefault(); setOver(''); const id = e.dataTransfer.getData('text/plain'); if (id) patch(id, { [gb.key]: o }); }}>
                <h4><span>{o || 'Sin asignar'}</span><span>{items.length}</span></h4>
                {items.map((r) => (
                  <div key={r.id} className="kcard" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', r.id)} onClick={() => open(r)}>
                    <div className="t1">{String(r[titleKey] ?? '')}</div>
                    {cardKeys.map((k) => r[k] ? <div key={k} className="t2">{F(k).type === 'money' ? eur(r[k]) : F(k).type === 'date' ? fdateY(r[k]) : F(k).type === 'percent' ? `${r[k]}%` : F(k).type === 'rating' ? '★'.repeat(r[k]) : String(r[k]).slice(0, 60)}</div> : null)}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="tw"><table className="t">
          <thead><tr>{cols.map((c) => <th key={c.key}>{c.label}</th>)}{p.extraCols?.map((c) => <th key={c.label}>{c.label}</th>)}</tr></thead>
          <tbody>{list.map((r, i) => (
            <tr key={r.id} onClick={() => open(r)}>
              {cols.map((c, ci) => <td key={c.key} data-label={c.label} className={ci === 0 ? 'td-main' : ''}>{fmtCell(c, r, { idx: i, toggle: () => patch(r.id, { [c.key]: !r[c.key] }) })}</td>)}
              {p.extraCols?.map((c) => <td key={c.label} data-label={c.label}>{c.render(r)}</td>)}
            </tr>))}</tbody>
        </table></div>
      )}

      <Modal open={!!draft} onClose={() => setDraft(null)} title={isNew ? (p.addLabel || 'Nuevo registro') : 'Editar'}
        footer={<>{!isNew && <Btn variant="danger" onClick={del} style={{ marginRight: 'auto' }}>Eliminar</Btn>}<Btn onClick={() => setDraft(null)}>Cancelar</Btn><Btn variant="primary" onClick={save}>Guardar</Btn></>}>
        {draft && p.fields.filter((f) => !(f.key in fixed)).map((f) => (
          <label key={f.key} className={`field ${f.full || f.type === 'long' || f.key === titleKey ? 'full' : ''}`}><span>{f.label}</span>{input(f)}</label>
        ))}
        {draft && p.modalExtra && <div className="field full">{p.modalExtra(draft)}</div>}
      </Modal>
    </div>
  );
}
