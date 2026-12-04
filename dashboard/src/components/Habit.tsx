'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { uid, today, addDays } from '@/lib/util';
import { Btn, Card } from './ui';

type H = { id: string; name: string; days: string[] };
const SEED: H[] = ['Entrenar', 'Leer 20 min', 'Dormir 7h+', 'Agua 2 L', 'Plan del día'].map((name) => ({ id: uid(), name, days: [] }));

export const habitStats = (hs: H[]) => {
  const t = today(); const done = hs.filter((h) => h.days.includes(t)).length;
  return { done, total: hs.length };
};
function streak(days: string[]) { let n = 0, d = days.includes(today()) ? today() : addDays(today(), -1); while (days.includes(d)) { n++; d = addDays(d, -1); } return n; }

export default function HabitTracker({ storeKey, title = 'Seguimiento de hábitos' }: { storeKey: string; title?: string }) {
  const [hs, setHs] = useStore<H[]>(storeKey, SEED);
  const [name, setName] = useState('');
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i - 13));
  const toggle = (id: string, d: string) => setHs((a) => a.map((h) => (h.id === id ? { ...h, days: h.days.includes(d) ? h.days.filter((x) => x !== d) : [...h.days, d] } : h)));
  const st = habitStats(hs);
  return (
    <Card title={title} action={<span className="muted small">Hoy: {st.done}/{st.total}</span>}>
      <div style={{ overflow: 'auto' }}>
        <div className="habit"><span />{days.map((d) => <span key={d} className="hd">{Number(d.slice(8))}</span>)}<span className="hd">racha</span><span /></div>
        {hs.map((h) => (
          <div key={h.id} className="habit">
            <input className="input" style={{ border: 0, background: 'none', padding: '2px 0' }} value={h.name} onChange={(e) => setHs((a) => a.map((x) => (x.id === h.id ? { ...x, name: e.target.value } : x)))} />
            {days.map((d) => <button key={d} className={`dot ${h.days.includes(d) ? 'on' : ''}`} onClick={() => toggle(h.id, d)} aria-label={`${h.name} ${d}`} />)}
            <span className="small" style={{ textAlign: 'center' }}>{streak(h.days)}🔥</span>
            <button className="btn ghost sm" onClick={() => confirm(`¿Quitar "${h.name}"?`) && setHs((a) => a.filter((x) => x.id !== h.id))} aria-label="Quitar">✕</button>
          </div>
        ))}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <input className="input" style={{ maxWidth: 280 }} placeholder="Nuevo hábito…" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && name.trim()) { setHs((a) => [...a, { id: uid(), name: name.trim(), days: [] }]); setName(''); } }} />
        <Btn onClick={() => { if (name.trim()) { setHs((a) => [...a, { id: uid(), name: name.trim(), days: [] }]); setName(''); } }}>Añadir</Btn>
      </div>
    </Card>
  );
}
