'use client';
import { ReactNode, useEffect, useState } from 'react';
import { useStore } from '@/lib/store';

export function Card({ title, action, children, className = '', pad = true }: { title?: ReactNode; action?: ReactNode; children?: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && <header className="card-h"><h3>{title}</h3><div className="row">{action}</div></header>}
      <div className={pad ? 'card-b' : ''}>{children}</div>
    </section>
  );
}
export function Stat({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: 'pos' | 'neg' }) {
  return <div className={`stat ${tone || ''}`}><div className="l">{label}</div><div className="v">{value}</div>{sub && <div className="s">{sub}</div>}</div>;
}
export function Progress({ value, ok }: { value: number; ok?: boolean }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  return <div className={`progress ${ok || v >= 100 ? 'ok' : ''}`} title={`${Math.round(v)}%`}><i style={{ width: `${v}%` }} /></div>;
}
const tones = ['b0', 'b1', 'b2', 'b3', 'b4', 'b5'];
export function Badge({ children, i = 0 }: { children: ReactNode; i?: number }) { return <span className={`badge ${tones[Math.abs(i) % 6]}`}>{children}</span>; }
export function Btn({ children, variant = '', sm, ...p }: any) {
  return <button type="button" {...p} className={`btn ${variant} ${sm ? 'sm' : ''} ${p.className || ''}`}>{children}</button>;
}
export function Tabs({ tabs, initial }: { tabs: { id: string; label: string; node: ReactNode }[]; initial?: string }) {
  const [id, setId] = useState(initial || tabs[0].id);
  const cur = tabs.find((t) => t.id === id) || tabs[0];
  return (
    <div>
      <div className="tabs" role="tablist">
        {tabs.map((t) => <button key={t.id} role="tab" aria-selected={t.id === cur.id} className={t.id === cur.id ? 'on' : ''} onClick={() => setId(t.id)}>{t.label}</button>)}
      </div>
      <div className="tab-body" key={cur.id}>{cur.node}</div>
    </div>
  );
}
export function Modal({ open, title, onClose, children, footer }: { open: boolean; title: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        <header><h3>{title}</h3><Btn variant="ghost" sm onClick={onClose} aria-label="Cerrar">✕</Btn></header>
        <div className="body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </div>
  );
}
export function PageHead({ n, title, sub, right }: { n?: string; title: string; sub?: string; right?: ReactNode }) {
  return <div className="pagehead"><div>{n && <div className="n">{n}</div>}<h1>{title}</h1>{sub && <p>{sub}</p>}</div><div className="row">{right}</div></div>;
}
export function NoteBox({ storeKey, placeholder, rows = 8, label }: { storeKey: string; placeholder?: string; rows?: number; label?: string }) {
  const [v, setV] = useStore<string>(storeKey, '');
  return <label className="nb">{label && <span>{label}</span>}<textarea className="ta" value={v} rows={rows} placeholder={placeholder} onChange={(e) => setV(e.target.value)} /></label>;
}
export function Empty({ children }: { children: ReactNode }) { return <div className="empty">{children}</div>; }
export function Stars({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  return <span className="stars">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" className={n <= (value || 0) ? 'on' : ''} onClick={() => onChange?.(n === value ? 0 : n)} disabled={!onChange} aria-label={`${n}`}>★</button>)}</span>;
}
