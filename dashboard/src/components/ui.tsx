'use client';
import { ReactNode, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { area } from '@/lib/areas';
import { AreaChip } from './Shell';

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
  // Un enlace a #id (p. ej. <a href="#tx">) abre esa pestaña
  useEffect(() => {
    const go = () => { const h = decodeURIComponent(location.hash.slice(1)); if (h && tabs.some((t) => t.id === h)) setId(h); };
    go(); addEventListener('hashchange', go); return () => removeEventListener('hashchange', go);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = tabs.find((t) => t.id === id) || tabs[0];
  return (
    <div>
      <div className="tabs" role="tablist">
        {tabs.map((t) => <button key={t.id} role="tab" aria-selected={t.id === cur.id} className={t.id === cur.id ? 'on' : ''} onClick={() => { setId(t.id); if (location.hash) history.replaceState(null, '', location.pathname + location.search); }}>{t.label}</button>)}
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
export function PageHead({ title, sub, right }: { n?: string; title: string; sub?: string; right?: ReactNode }) {
  const seg = (usePathname() || '/').split('/')[1] || '';
  const a = area(seg);
  return (
    <div className="pagehead">
      {a && <AreaChip id={a.id} size={52} />}
      <div className="ph-t"><h1>{title}</h1>{(sub || a?.desc) && <p>{sub || a?.desc}</p>}</div>
      {right && <div className="row ph-r">{right}</div>}
    </div>
  );
}
export function NoteBox({ storeKey, placeholder, rows = 8, label }: { storeKey: string; placeholder?: string; rows?: number; label?: string }) {
  const [v, setV] = useStore<string>(storeKey, '');
  return <label className="nb">{label && <span>{label}</span>}<textarea className="ta" value={v} rows={rows} placeholder={placeholder} onChange={(e) => setV(e.target.value)} /></label>;
}
export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="empty"><span className="empty-i" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.5l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" /></svg></span><p>{children}</p>{action}</div>;
}
export function Stars({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  return <span className="stars">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" className={n <= (value || 0) ? 'on' : ''} onClick={() => onChange?.(n === value ? 0 : n)} disabled={!onChange} aria-label={`${n}`}>★</button>)}</span>;
}
