'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { BASE, useSync } from '@/lib/store';
import { AREAS, GROUPS, ICONS, area } from '@/lib/areas';
import Palette from './Palette';
import Chat from './Chat';

// Pestañas fijas de la barra inferior en el móvil (el resto, en «Más»)
const TABS = ['home', 'planning', 'projects', 'finance'];

export function Icon({ d, size = 22, stroke = 1.8 }: { d: string; size?: number; stroke?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
/** Cuadradito de color con el icono de la sección */
export function AreaChip({ id, size = 34 }: { id: string; size?: number }) {
  const a = area(id); if (!a) return null;
  return <span className="chipi" style={{ ['--c' as any]: a.color, width: size, height: size }}><Icon d={a.icon} size={Math.round(size * 0.56)} stroke={2} /></span>;
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '/'; const sync = useSync();
  const seg = path.split('/')[1] || '';
  const [more, setMore] = useState(false);
  const [pal, setPal] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement; const typing = /INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setPal((v) => !v); }
      else if ((e.key === 'j' || e.key === 'J') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); dispatchEvent(new CustomEvent('dash:chat')); }
      else if (e.key === '/' && !typing) { e.preventDefault(); setPal(true); }
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, []);
  const current = area(seg);
  useEffect(() => { setMore(false); }, [path]);
  useEffect(() => {
    if (!more) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMore(false); };
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc);
  }, [more]);
  async function logout() { await fetch(`${BASE}/api/logout`, { method: 'POST' }); location.href = BASE + '/login'; }
  const status = sync.error ? 'Error al guardar, reintentando' : sync.saving ? 'Guardando…' : sync.backend === 'redis' ? 'Todo guardado en la nube' : sync.backend === 'memory' ? 'Sin base de datos' : ' ';
  const tone = sync.error || sync.backend === 'memory' ? 'bad' : sync.saving ? 'busy' : 'ok';
  const inTabs = TABS.includes(seg);
  const navLink = (id: string, cls = '') => {
    const a = area(id)!;
    return <Link key={id} href={`/${id}`} className={`${cls} ${seg === id ? 'on' : ''}`} aria-current={seg === id ? 'page' : undefined} style={{ ['--c' as any]: a.color }}>
      <span className="ni"><Icon d={a.icon} size={18} stroke={2} /></span><span>{a.label}</span></Link>;
  };
  return (
    <div className="shell" style={{ ['--area' as any]: current?.color || '#2a4fd6' }}>
      <aside className="side">
        <Link href="/home" className="brand"><b><img src="/dashboard/logo-oh-mark.svg" alt="" width={20} height={13} /></b><span>Oriol Huguet<small>Panel personal</small></span></Link>
        <button type="button" className="search-btn" onClick={() => setPal(true)}><Icon d={ICONS.search} size={17} /><span>Buscar en todo…</span><kbd>⌘K</kbd></button>
        <nav className="nav" aria-label="Secciones">
          {GROUPS.map((g) => (
            <div key={g} className="nav-g"><div className="nav-t">{g}</div>{AREAS.filter((a) => a.group === g).map((a) => navLink(a.id))}</div>
          ))}
        </nav>
        <div className="foot">
          <span className={`sync-pill ${tone}`}><i />{status}</span>
          <button className="btn ghost sm" onClick={logout}><Icon d={ICONS.logout} size={16} />Cerrar sesión</button>
        </div>
      </aside>

      <header className="topbar">
        <Link href="/home" className="brand"><b><img src="/dashboard/logo-oh-mark.svg" alt="" width={20} height={13} /></b><span>{current ? current.label : 'Oriol Huguet'}</span></Link>
        <span className="row" style={{ gap: 12 }}><button type="button" className="top-search" aria-label="Buscar o añadir" onClick={() => setPal(true)}><Icon d={ICONS.search} size={20} /></button><span className={`sync-dot ${tone}`} aria-live="polite" title={status} /></span>
      </header>

      <main className="main">
        {sync.backend === 'memory' && <div className="banner">Aún no hay base de datos conectada: los datos solo se guardan en este navegador. Conecta Upstash Redis desde Vercel → Storage (ver README).</div>}
        {children}
      </main>

      <nav className="tabbar" aria-label="Secciones principales">
        {TABS.map((id) => { const a = area(id)!; return (
          <Link key={id} href={`/${id}`} className={seg === id ? 'on' : ''} aria-current={seg === id ? 'page' : undefined} style={{ ['--c' as any]: a.color }}>
            <span className="ti"><Icon d={a.icon} /></span><span>{a.short}</span></Link>); })}
        <button type="button" className={!inTabs || more ? 'on' : ''} aria-expanded={more} aria-controls="more-sheet" onClick={() => setMore(!more)}>
          <span className="ti"><Icon d={ICONS.more} /></span><span>Más</span>
        </button>
      </nav>

      <Palette open={pal} onClose={() => setPal(false)} />
      <Chat />
      {more && (
        <div className="sheet-bg" onClick={() => setMore(false)}>
          <div className="sheet" id="more-sheet" role="dialog" aria-modal="true" aria-label="Todas las secciones" onClick={(e) => e.stopPropagation()}>
            <span className="grab" aria-hidden="true" />
            {GROUPS.map((g) => (
              <div key={g} className="sheet-g"><div className="nav-t">{g}</div><div className="sheet-grid">{AREAS.filter((a) => a.group === g).map((a) => navLink(a.id))}</div></div>
            ))}
            <div className="sheet-foot">
              <span className={`sync-pill ${tone}`}><i />{status}</span>
              <button className="btn" onClick={logout}><Icon d={ICONS.logout} size={16} />Cerrar sesión</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
