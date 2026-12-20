'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { BASE, useSync } from '@/lib/store';

export const NAV = [
  ['home', '01', 'Home'], ['vision', '02', 'Vision & Goals'], ['planning', '03', 'Planning'], ['finance', '04', 'Finance'],
  ['health', '05', 'Health & Fitness'], ['education', '06', 'Education'], ['career', '07', 'Career'], ['projects', '08', 'Projects'],
  ['relationships', '09', 'Relationships'], ['experiences', '10', 'Experiences'], ['brain', '11', 'Second Brain'], ['resources', '12', 'Resources'],
] as const;

// Pestañas fijas de la barra inferior en el móvil (el resto, en «Más»)
const TABS = [
  ['home', 'Inicio', 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'],
  ['planning', 'Agenda', 'M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z'],
  ['projects', 'Proyectos', 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  ['finance', 'Finanzas', 'M4 19V9M10 19V5M16 19v-7M22 19H2'],
] as const;

function Icon({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '/'; const sync = useSync();
  const seg = path.split('/')[1] || '';
  const [more, setMore] = useState(false);
  const current = NAV.find(([h]) => h === seg);
  useEffect(() => { setMore(false); }, [path]);
  useEffect(() => {
    if (!more) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMore(false); };
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc);
  }, [more]);
  async function logout() { await fetch(`${BASE}/api/logout`, { method: 'POST' }); location.href = BASE + '/login'; }
  const status = sync.error ? '⚠ Error al guardar (reintentando)' : sync.saving ? 'Guardando…' : sync.backend === 'redis' ? '✓ Guardado en la nube' : sync.backend === 'memory' ? '⚠ Sin base de datos' : ' ';
  const inTabs = TABS.some(([h]) => h === seg);
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><b><img src="/dashboard/logo-oh-mark.svg" alt="" width={20} height={13} /></b>Oriol Huguet</div>
        <nav className="nav">{NAV.map(([h, n, l]) => <Link key={h} href={`/${h}`} className={seg === h ? 'on' : ''}><b>{n}</b>{l}</Link>)}</nav>
        <div className="foot">
          <span>{status}</span>
          <button className="btn sm" onClick={logout}>Cerrar sesión</button>
        </div>
      </aside>

      <header className="topbar">
        <span className="brand"><b><img src="/dashboard/logo-oh-mark.svg" alt="" width={20} height={13} /></b>{current ? current[2] : 'Oriol Huguet'}</span>
        <span className={'sync' + (sync.error ? ' bad' : '')} aria-live="polite">{sync.error ? '⚠' : sync.saving ? '…' : sync.backend === 'redis' ? '✓' : ''}</span>
      </header>

      <main className="main">
        {sync.backend === 'memory' && <div className="banner">Aún no hay base de datos conectada: los datos solo se guardan en este navegador. Conecta Upstash Redis desde Vercel → Storage (ver README).</div>}
        {children}
      </main>

      <nav className="tabbar" aria-label="Secciones principales">
        {TABS.map(([h, l, d]) => <Link key={h} href={`/${h}`} className={seg === h ? 'on' : ''} aria-current={seg === h ? 'page' : undefined}><Icon d={d} /><span>{l}</span></Link>)}
        <button type="button" className={!inTabs || more ? 'on' : ''} aria-expanded={more} aria-controls="more-sheet" onClick={() => setMore(!more)}>
          <Icon d="M4 6h16M4 12h16M4 18h16" /><span>Más</span>
        </button>
      </nav>

      {more && (
        <div className="sheet-bg" onClick={() => setMore(false)}>
          <div className="sheet" id="more-sheet" role="dialog" aria-modal="true" aria-label="Todas las secciones" onClick={(e) => e.stopPropagation()}>
            <span className="grab" aria-hidden="true" />
            <div className="sheet-grid">
              {NAV.map(([h, n, l]) => <Link key={h} href={`/${h}`} className={seg === h ? 'on' : ''}><b>{n}</b>{l}</Link>)}
            </div>
            <div className="sheet-foot">
              <span className="muted small">{status}</span>
              <button className="btn" onClick={logout}>Cerrar sesión</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
