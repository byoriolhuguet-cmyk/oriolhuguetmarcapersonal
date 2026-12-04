'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { uid, today, fdateY } from '@/lib/util';
import { Btn } from './ui';

type N = { id: string; title: string; body: string; tag?: string; date: string; t: number };
export default function NotesPane({ storeKey, label = 'Nota', tagLabel = 'Tema' }: { storeKey: string; label?: string; tagLabel?: string }) {
  const [notes, setNotes] = useStore<N[]>(storeKey, []);
  const [sel, setSel] = useState<string>('');
  const [q, setQ] = useState('');
  const cur = notes.find((n) => n.id === sel) || null;
  const list = [...notes].filter((n) => !q || (n.title + n.body + (n.tag || '')).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.t - a.t);
  const upd = (ch: Partial<N>) => setNotes((a) => a.map((n) => (n.id === sel ? { ...n, ...ch, t: Date.now() } : n)));
  const add = () => { const n: N = { id: uid(), title: '', body: '', date: today(), t: Date.now() }; setNotes((a) => [n, ...a]); setSel(n.id); };
  return (
    <div className="notes">
      <div>
        <div className="row" style={{ marginBottom: 8 }}><input className="input" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} /><Btn variant="primary" onClick={add}>+</Btn></div>
        <div className="list">
          {list.map((n) => <button key={n.id} className={n.id === sel ? 'on' : ''} onClick={() => setSel(n.id)}><b>{n.title || `${label} sin título`}</b><div className="tiny muted">{fdateY(n.date)}{n.tag ? ` · ${n.tag}` : ''} — {n.body.slice(0, 40)}</div></button>)}
          {!list.length && <div className="empty">Aún no hay {label.toLowerCase()}s.</div>}
        </div>
      </div>
      <div className="ed">
        {cur ? (<>
          <input className="title" placeholder="Título" value={cur.title} onChange={(e) => upd({ title: e.target.value })} />
          <div className="row"><input className="input" style={{ maxWidth: 220 }} placeholder={tagLabel} value={cur.tag || ''} onChange={(e) => upd({ tag: e.target.value })} /><input className="input" type="date" style={{ maxWidth: 160 }} value={cur.date} onChange={(e) => upd({ date: e.target.value })} /><span className="grow" style={{ flex: 1 }} /><Btn variant="danger" onClick={() => { if (confirm('¿Eliminar?')) { setNotes((a) => a.filter((n) => n.id !== sel)); setSel(''); } }}>Eliminar</Btn></div>
          <textarea placeholder="Escribe aquí…" value={cur.body} onChange={(e) => upd({ body: e.target.value })} />
        </>) : <div className="empty">Selecciona o crea una {label.toLowerCase()}.</div>}
      </div>
    </div>
  );
}
