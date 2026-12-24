'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AREAS, ICONS, SUBTABS, area } from '@/lib/areas';
import { useStore } from '@/lib/store';
import { Icon, AreaChip } from './Shell';

type Hit = { key: string; label: string; hint: string; areaId: string; icon?: string; go: () => void };
const norm = (s: string) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Buscador universal: ⌘K / Ctrl+K o «/» para saltar a cualquier sitio, añadir algo o encontrar una tarea, nota o persona */
export default function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter(); const path = usePathname();
  const [q, setQ] = useState(''); const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null); const list = useRef<HTMLDivElement>(null);
  const [todo] = useStore<any[]>('plan:todo', []); const [notes] = useStore<any[]>('brain:notes', []);
  const [ideas] = useStore<any[]>('brain:ideas', []); const [people] = useStore<any[]>('rel:people', []);
  const [items] = useStore<any[]>('plan:items', []);
  useEffect(() => { if (open) { setQ(''); setSel(0); setTimeout(() => input.current?.focus(), 10); } }, [open]);
  // Búsqueda en todo el panel (y Google Calendar) en el servidor
  const [remote, setRemote] = useState<{ q: string; r: any[] }>({ q: '', r: [] });
  useEffect(() => {
    const qq = q.trim(); if (qq.length < 2) { setRemote({ q: '', r: [] }); return; }
    const id = setTimeout(() => { fetch(`/dashboard/api/search?q=${encodeURIComponent(qq)}`).then((r) => r.json()).then((j) => setRemote({ q: qq, r: j.results || [] })).catch(() => {}); }, 180);
    return () => clearTimeout(id);
  }, [q]);
  const askChat = (text: string) => { onClose(); setTimeout(() => dispatchEvent(new CustomEvent('dash:chat', { detail: text })), 30); };

  const nav = (href: string) => {
    onClose();
    const [p, h] = href.split('#');
    if (p === path) { if (h) { history.replaceState(null, '', `${location.pathname}#${encodeURIComponent(h)}`); dispatchEvent(new HashChangeEvent('hashchange')); } }
    else router.push(href.split('#')[0] + (h ? '#' + encodeURIComponent(h) : ''));
  };
  const quick = (k: string) => { onClose(); if (path === '/home') dispatchEvent(new CustomEvent('dash:quick', { detail: k })); else router.push('/home?add=' + k); };

  const hits = useMemo(() => {
    const n = norm(q.trim());
    const actions: Hit[] = [
      { key: 'a-task', label: 'Añadir tarea', hint: 'Acción', areaId: 'planning', icon: ICONS.check, go: () => quick('task') },
      { key: 'a-event', label: 'Añadir evento', hint: 'Acción', areaId: 'planning', icon: ICONS.planning, go: () => quick('event') },
      { key: 'a-money', label: 'Apuntar gasto o ingreso', hint: 'Acción', areaId: 'finance', icon: ICONS.euro, go: () => quick('money') },
      { key: 'a-note', label: 'Guardar idea o nota', hint: 'Acción', areaId: 'brain', icon: ICONS.brain, go: () => quick('note') },
    ];
    const places: Hit[] = AREAS.flatMap((a) => [
      { key: a.id, label: a.label, hint: 'Sección', areaId: a.id, go: () => nav('/' + a.id) },
      ...(SUBTABS[a.id] || []).map(([id, l]) => ({ key: a.id + id, label: l, hint: a.label, areaId: a.id, go: () => nav(`/${a.id}#${id}`) })),
    ]);
    if (!n) return [...actions, ...places.filter((p) => p.hint === 'Sección')];
    const data: Hit[] = [
      ...todo.map((t) => ({ key: 't' + t.id, label: t.task, hint: t.status === 'Hecho' ? 'Tarea hecha' : 'Tarea', areaId: 'planning', icon: ICONS.check, go: () => nav('/planning#todo') })),
      ...items.map((t) => ({ key: 'e' + t.id, label: t.title, hint: `Evento · ${t.date}`, areaId: 'planning', icon: ICONS.planning, go: () => nav('/planning#day') })),
      ...notes.map((t) => ({ key: 'n' + t.id, label: t.title || (t.body || '').slice(0, 60), hint: 'Nota', areaId: 'brain', icon: ICONS.note, go: () => nav('/brain#notes') })),
      ...ideas.map((t) => ({ key: 'i' + t.id, label: t.title || t.idea || t.name, hint: 'Idea', areaId: 'brain', icon: ICONS.brain, go: () => nav('/brain#ideas') })),
      ...people.map((t) => ({ key: 'p' + t.id, label: t.name, hint: t.category || 'Persona', areaId: 'relationships', go: () => nav(t.category ? `/relationships#${t.category}` : '/relationships') })),
    ];
    const score = (h: Hit) => { const l = norm(h.label); if (!l) return -1; if (l.startsWith(n)) return 3; if (l.includes(n)) return 2; if (norm(h.hint).includes(n)) return 1; return -1; };
    const local = [...actions, ...places, ...data].map((h) => [h, score(h)] as const).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).map(([h]) => h);
    const seen = new Set(local.map((h) => norm(h.label)));
    const far: Hit[] = (remote.q === q.trim() ? remote.r : []).filter((r: any) => !seen.has(norm(r.title))).map((r: any, i: number) => ({ key: 'r' + i, label: r.title, hint: r.kind + (r.sub ? ` · ${r.sub}` : ''), areaId: r.area, go: () => nav(r.href) }));
    const chat: Hit = { key: 'chat', label: `Preguntar o apuntar en el chat: «${q.trim()}»`, hint: 'Chat', areaId: 'connections', icon: ICONS.chat, go: () => askChat(q.trim()) };
    return [...local.slice(0, 12), ...far.slice(0, 20), chat];
  }, [q, todo, items, notes, ideas, people, path, remote]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { setSel(0); }, [q]);
  useEffect(() => { list.current?.querySelector<HTMLElement>('[data-on="1"]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);
  if (!open) return null;
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); hits[sel]?.go(); }
    else if (e.key === 'Escape') onClose();
  };
  return (
    <div className="pal-bg" onClick={onClose}>
      <div className="pal" role="dialog" aria-modal="true" aria-label="Buscar" onClick={(e) => e.stopPropagation()}>
        <div className="pal-in"><Icon d={ICONS.search} size={20} /><input ref={input} autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={key} placeholder="Busca lo que sea: personas, gastos, notas, eventos… o escribe para el chat" aria-label="Buscar" /><kbd>Esc</kbd></div>
        <div className="pal-l" ref={list} role="listbox">
          
          {hits.map((h, i) => { const a = area(h.areaId)!; return (
            <button key={h.key} type="button" role="option" aria-selected={i === sel} data-on={i === sel ? '1' : '0'} className={`pal-i ${i === sel ? 'on' : ''}`} onMouseEnter={() => setSel(i)} onClick={h.go} style={{ ['--c' as any]: a.color }}>
              {h.icon ? <span className="chipi" style={{ ['--c' as any]: a.color, width: 30, height: 30 }}><Icon d={h.icon} size={16} stroke={2} /></span> : <AreaChip id={h.areaId} size={30} />}
              <span className="pal-t">{h.label}</span><span className="pal-h">{h.hint}</span>
            </button>); })}
        </div>
        <div className="pal-f"><span><kbd>↑</kbd><kbd>↓</kbd> moverte</span><span><kbd>↵</kbd> abrir</span><span><kbd>⌘</kbd><kbd>K</kbd> buscar</span><span><kbd>⌘</kbd><kbd>J</kbd> chat</span></div>
      </div>
    </div>
  );
}
