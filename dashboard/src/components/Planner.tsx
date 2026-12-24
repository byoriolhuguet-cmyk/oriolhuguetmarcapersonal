'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { uid, today, addDays, startOfWeek, parse, iso, MONTHS, WEEKDAYS, WEEKDAYS_LONG, parseQuick, gcalLink, cap } from '@/lib/util';
import { Btn } from './ui';

export type PItem = { id: string; title: string; date: string; time?: string; done?: boolean; kind?: string };

function useItems(key: string) { return useStore<PItem[]>(key, []); }

export function QuickAdd({ onAdd, placeholder = 'Añadir… (ej. "9:30 Reunión")' }: { onAdd: (title: string, time: string) => void; placeholder?: string }) {
  const [v, setV] = useState('');
  return <input className="input" value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)}
    onKeyDown={(e) => { if (e.key === 'Enter' && v.trim()) { const q = parseQuick(v); onAdd(q.title, q.time); setV(''); } }} />;
}

export function DayList({ storeKey, date, compact, quiet }: { storeKey: string; date: string; compact?: boolean; quiet?: boolean }) {
  const [items, setItems] = useItems(storeKey);
  const day = items.filter((i) => i.date === date).sort((a, b) => (a.time || '99') < (b.time || '99') ? -1 : 1);
  const upd = (id: string, ch: Partial<PItem>) => setItems((a) => a.map((i) => (i.id === id ? { ...i, ...ch } : i)));
  const done = day.filter((d) => d.done).length;
  return (
    <div>
      {!compact && <div className="tiny muted" style={{ marginBottom: 6 }}>{done}/{day.length} completado</div>}
      {day.map((i) => (
        <div key={i.id} className={`item ${i.done ? 'done' : ''}`}>
          <input type="checkbox" checked={!!i.done} onChange={(e) => upd(i.id, { done: e.target.checked })} />
          <input type="time" className="tm" aria-label="Hora" value={i.time || ''} onChange={(e) => upd(i.id, { time: e.target.value })} />
          <input type="text" aria-label="Evento" value={i.title} onChange={(e) => upd(i.id, { title: e.target.value })} />
          <a className="it-a" title="Añadir a Google Calendar" aria-label="Añadir a Google Calendar" href={gcalLink(i.title, i.date, i.time)} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18M12 13v5M9.5 15.5h5" /></svg></a>
          <button className="it-a it-x" aria-label="Eliminar" onClick={() => setItems((a) => a.filter((x) => x.id !== i.id))}>✕</button>
        </div>
      ))}
      {!day.length && !quiet && <div className="muted small" style={{ padding: '8px 0' }}>Día libre.</div>}
      <div style={{ marginTop: 8 }}><QuickAdd onAdd={(title, time) => setItems((a) => [...a, { id: uid(), title, date, time }])} /></div>
    </div>
  );
}

export function MonthGrid({ items, selected, onPick }: { items: { date: string; title: string; done?: boolean }[]; selected?: string; onPick?: (d: string) => void }) {
  const [ym, setYm] = useState(today().slice(0, 7));
  const [y, m] = ym.split('-').map(Number);
  const first = iso(new Date(y, m - 1, 1));
  const start = startOfWeek(first);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const shift = (n: number) => { const d = new Date(y, m - 1 + n, 1); setYm(iso(d).slice(0, 7)); };
  const t = today();
  return (
    <div>
      <div className="row between" style={{ marginBottom: 10 }}>
        <h3 style={{ fontSize: 20 }}>{cap(MONTHS[m - 1])} {y}</h3>
        <div className="row"><Btn sm onClick={() => shift(-1)}>←</Btn><Btn sm onClick={() => setYm(t.slice(0, 7))}>Hoy</Btn><Btn sm onClick={() => shift(1)}>→</Btn></div>
      </div>
      <div className="month">
        {WEEKDAYS.map((d) => <div key={d} className="dh">{d}</div>)}
        {cells.map((d) => {
          const its = items.filter((i) => i.date === d);
          return (
            <div key={d} className={`cell ${d.slice(0, 7) !== ym ? 'out' : ''} ${d === t ? 'today' : ''} ${d === selected ? 'sel' : ''}`} onClick={() => onPick?.(d)}>
              <span className="d">{Number(d.slice(8))}</span>
              {its.slice(0, 3).map((i, k) => <span key={k} className={`chip ${i.done ? 'done' : ''}`}>{i.title}</span>)}
              {its.length > 3 && <span className="tiny muted">+{its.length - 3} más</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Planner({ storeKey, mode }: { storeKey: string; mode: 'day' | 'week' | 'month' }) {
  const [items, setItems] = useItems(storeKey);
  const [date, setDate] = useState(today());
  const t = today();
  if (mode === 'day') {
    const d = parse(date);
    return (
      <div className="card"><div className="card-b">
        <div className="row between" style={{ marginBottom: 10 }}>
          <h3 style={{ fontSize: 22 }}>{cap(WEEKDAYS_LONG[(d.getDay() + 6) % 7])}, {d.getDate()} de {MONTHS[d.getMonth()]}</h3>
          <div className="row"><Btn sm onClick={() => setDate(addDays(date, -1))}>←</Btn><Btn sm onClick={() => setDate(t)}>Hoy</Btn><Btn sm onClick={() => setDate(addDays(date, 1))}>→</Btn></div>
        </div>
        <DayList storeKey={storeKey} date={date} />
      </div></div>
    );
  }
  if (mode === 'week') {
    const s = startOfWeek(date);
    return (
      <div>
        <div className="row between" style={{ marginBottom: 10 }}>
          <h3 style={{ fontSize: 20 }}>Semana del {parse(s).getDate()} de {MONTHS[parse(s).getMonth()]}</h3>
          <div className="row"><Btn sm onClick={() => setDate(addDays(date, -7))}>←</Btn><Btn sm onClick={() => setDate(t)}>Hoy</Btn><Btn sm onClick={() => setDate(addDays(date, 7))}>→</Btn></div>
        </div>
        <div className="week">
          {Array.from({ length: 7 }, (_, i) => addDays(s, i)).map((d, i) => (
            <div key={d} className={`dcol ${d === t ? 'today' : ''}`}>
              <div className="small" style={{ fontWeight: 600 }}>{cap(WEEKDAYS_LONG[i]).slice(0, 3)} {Number(d.slice(8))}</div>
              <DayList storeKey={storeKey} date={d} compact />
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="grid g21">
      <div className="card"><div className="card-b"><MonthGrid items={items} selected={date} onPick={setDate} /></div></div>
      <div className="card"><div className="card-b"><h3 style={{ fontSize: 18, marginBottom: 8 }}>{parse(date).getDate()} de {MONTHS[parse(date).getMonth()]}</h3><DayList storeKey={storeKey} date={date} /></div></div>
    </div>
  );
}
