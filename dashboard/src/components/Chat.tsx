'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BASE } from '@/lib/store';
import { ICONS, area } from '@/lib/areas';
import { Icon, AreaChip } from './Shell';

type Hit = { kind: string; title: string; sub: string; area: string; href: string };
type Msg = { me: boolean; t: string; results?: Hit[]; actions?: { label: string; text: string }[] };
const HELLO: Msg = { me: false, t: 'Hola, Oriol. Escríbeme lo que quieras apuntar o buscar, como en WhatsApp. Por ejemplo:' };
const TIPS = ['qué tengo mañana', 'gasto 12 comida menú', 'tarea llamar al club el lunes', 'cuánto he gastado este mes', 'busca Recomed', 'ayuda'];
const KEY = 'dash:chat';

/** Texto del bot: *negrita* y saltos de línea */
function Rich({ t }: { t: string }) {
  return <>{t.split('\n').map((l, i) => <span key={i}>{l.split(/(\*[^*]+\*)/g).map((p, k) => (p.startsWith('*') && p.endsWith('*') && p.length > 2 ? <b key={k}>{p.slice(1, -1)}</b> : p))}<br /></span>)}</>;
}

/** Chat del panel: añade, pregunta y busca escribiendo. Se abre con el botón flotante, el buscador o el evento «dash:chat». */
export default function Chat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [line, setLine] = useState(''); const [busy, setBusy] = useState(false); const [ai, setAi] = useState(false);
  const box = useRef<HTMLDivElement>(null); const inp = useRef<HTMLInputElement>(null);

  useEffect(() => { try { const s = sessionStorage.getItem(KEY); if (s) setMsgs(JSON.parse(s)); } catch {} }, []);
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-40))); } catch {} setTimeout(() => box.current?.scrollTo({ top: 1e6, behavior: 'smooth' }), 20); }, [msgs]);
  useEffect(() => { if (open) setTimeout(() => inp.current?.focus(), 50); }, [open]);
  useEffect(() => {
    const on = (e: Event) => { setOpen(true); const t = (e as CustomEvent).detail; if (typeof t === 'string' && t.trim()) send(t); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('dash:chat', on); addEventListener('keydown', esc);
    return () => { removeEventListener('dash:chat', on); removeEventListener('keydown', esc); };
  }); // eslint-disable-line react-hooks/exhaustive-deps

  async function send(txt = line) {
    const text = txt.trim(); if (!text || busy) return;
    setLine(''); setMsgs((m) => [...m, { me: true, t: text }]); setBusy(true);
    const r = await fetch(`${BASE}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, history: msgs.slice(1).slice(-10).map((m) => ({ me: m.me, t: m.t })) }) })
      .then((x) => (x.status === 401 ? (location.href = BASE + '/login', null) : x.json())).catch(() => null);
    setBusy(false); if (r) setAi(!!r.ai);
    setMsgs((m) => [...m, r ? { me: false, t: r.reply || r.error, results: r.results, actions: r.actions } : { me: false, t: 'No hay conexión. Inténtalo de nuevo.' }]);
    // Lo guardado en el servidor se refleja al volver a la pantalla
    if (r && !r.results?.length) dispatchEvent(new Event('focus'));
  }

  return (
    <>
      <button type="button" className={`chat-fab ${open ? 'on' : ''}`} onClick={() => setOpen(!open)} aria-label={open ? 'Cerrar chat' : 'Abrir chat'} aria-expanded={open}>
        <Icon d={open ? 'M6 6l12 12M18 6L6 18' : ICONS.chat} size={24} stroke={2} />
      </button>
      {open && <div className="chat-bg" onClick={() => setOpen(false)} />}
      <aside className={`chat ${open ? 'open' : ''}`} aria-label="Chat del panel" aria-hidden={!open}>
        <header className="chat-h">
          <span className="chat-av"><img src="/dashboard/logo-oh-mark.svg" alt="" width={18} /></span>
          <div><b>Tu panel {ai && <span className="ai-tag">IA</span>}</b><small>{ai ? 'Escríbeme como quieras: lo entiendo' : 'Apunta, pregunta y busca escribiendo'}</small></div>
          <button type="button" className="it-a" onClick={() => setMsgs([HELLO])} title="Borrar conversación" aria-label="Borrar conversación"><Icon d={ICONS.refresh} size={16} /></button>
          <button type="button" className="it-a" onClick={() => setOpen(false)} aria-label="Cerrar"><Icon d="M6 6l12 12M18 6L6 18" size={18} /></button>
        </header>
        <div className="chat-b" ref={box} aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`cm ${m.me ? 'me' : ''}`}>
              <div className="cm-t"><Rich t={m.t} /></div>
              {!!m.results?.length && <div className="cm-r">{m.results.map((h, k) => (
                <Link key={k} href={h.href} className="cm-hit" onClick={() => { if (innerWidth < 980) setOpen(false); }} style={{ ['--c' as any]: area(h.area)?.color }}>
                  <AreaChip id={h.area} size={28} /><span><b>{h.title}</b><small>{h.kind}{h.sub ? ` · ${h.sub}` : ''}</small></span></Link>))}</div>}
              {!!m.actions?.length && <div className="cm-a">{m.actions.map((a) => <button key={a.label} type="button" onClick={() => send(a.text)}>{a.label}</button>)}</div>}
            </div>
          ))}
          {msgs.length === 1 && <div className="cm-tips">{TIPS.map((x) => <button key={x} type="button" onClick={() => send(x)}>{x}</button>)}</div>}
          {busy && <div className="cm"><div className="cm-t typing"><i /><i /><i /></div></div>}
        </div>
        <form className="chat-f" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input ref={inp} value={line} onChange={(e) => setLine(e.target.value)} placeholder="Escribe aquí… («gasto 8 café», «qué tengo el viernes»)" aria-label="Mensaje" enterKeyHint="send" />
          <button type="submit" disabled={!line.trim() || busy} aria-label="Enviar"><Icon d="M4 12l16-8-6 16-2-7z" size={18} stroke={2} /></button>
        </form>
      </aside>
    </>
  );
}
