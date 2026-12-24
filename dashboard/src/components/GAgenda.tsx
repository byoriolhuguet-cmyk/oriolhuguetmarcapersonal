'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { useGcal } from '@/lib/gcal';
import { today, addDays, startOfWeek, parse, MONTHS, fdate } from '@/lib/util';
import { ICONS } from '@/lib/areas';
import { Icon } from './Shell';
import type { PItem } from './Planner';

const WD = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/** Semana con tus eventos de Google Calendar y los del panel, juntos */
export default function GAgenda() {
  const t = today();
  const [week, setWeek] = useState(startOfWeek(t));
  const end = addDays(week, 6);
  const { events, calendars, loading } = useGcal(week, end);
  const [items] = useStore<PItem[]>('plan:items', []);
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const m0 = parse(week), m1 = parse(end);
  const title = m0.getMonth() === m1.getMonth() ? `${m0.getDate()}–${m1.getDate()} de ${MONTHS[m0.getMonth()]}` : `${fdate(week)} – ${fdate(end)}`;
  const none = !loading && !calendars.length;
  return (
    <div className="stack">
      <div className="gag-h">
        <div className="row"><button className="btn sm" onClick={() => setWeek(addDays(week, -7))} aria-label="Semana anterior">‹</button>
          <button className="btn sm" onClick={() => setWeek(startOfWeek(t))}>Hoy</button>
          <button className="btn sm" onClick={() => setWeek(addDays(week, 7))} aria-label="Semana siguiente">›</button>
          <b className="gag-t">{title}</b></div>
        <div className="row gag-cals">
          {calendars.map((c) => <span key={c.id} className={`gag-cal ${c.ok ? '' : 'bad'}`} title={c.error || `${c.count} eventos`}><i style={{ background: c.color }} />{c.name}{!c.ok && ' · error'}</span>)}
          <span className="gag-cal"><i style={{ background: 'var(--ink)' }} />Panel</span>
          <a className="btn sm" href="https://calendar.google.com" target="_blank" rel="noopener noreferrer">Abrir Google Calendar ↗</a>
        </div>
      </div>
      {none && <div className="onboard"><div><b>Conecta tu Google Calendar</b><span>Así verás aquí, en Inicio y en tu informe diario todos tus eventos sin apuntarlos dos veces. Se hace en un minuto.</span></div><Link className="btn primary" href="/connections">Conectar</Link></div>}
      <div className="gag">
        {days.map((d, i) => {
          const ev = [...events.filter((e) => e.date <= d && e.endDate >= d).map((e) => ({ k: e.id, time: e.allDay || e.date !== d ? '' : e.time, end: e.allDay ? '' : e.end, title: e.title, where: e.location, color: e.color, g: true })),
            ...items.filter((x) => x.date === d).map((x) => ({ k: x.id, time: x.time || '', end: '', title: x.title, where: '', color: 'var(--ink)', g: false, done: x.done }))]
            .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
          return (
            <section key={d} className={`gag-d ${d === t ? 'now' : ''} ${d < t ? 'past' : ''}`}>
              <header><span>{WD[i]}</span><b>{parse(d).getDate()}</b></header>
              <div className="gag-l">
              {ev.map((e) => (
                <div key={e.k} className={`gag-e ${e.time ? '' : 'all'} ${(e as any).done ? 'done' : ''}`} style={{ ['--c' as any]: e.color }} title={e.where || undefined}>
                  {e.time && <small>{e.time}{e.end ? `–${e.end}` : ''}</small>}<span>{e.title}</span>{e.where && <em><Icon d={ICONS.experiences} size={11} />{e.where}</em>}
                </div>
              ))}
              {!ev.length && <div className="gag-free">Libre</div>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
