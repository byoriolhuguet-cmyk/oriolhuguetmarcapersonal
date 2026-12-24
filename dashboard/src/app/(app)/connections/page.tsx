'use client';
import { useEffect, useRef, useState } from 'react';
import { BASE, useStore } from '@/lib/store';
import { refreshGcal } from '@/lib/gcal';
import { ICONS } from '@/lib/areas';
import { Icon } from '@/components/Shell';
import { PageHead, Btn, Modal } from '@/components/ui';

type Cal = { id: string; name: string; color: string; url: string; fromEnv?: boolean; ok?: boolean; error?: string; count?: number };
type St = { backend: string; calendars: Cal[]; email: { ready: boolean; to: string }; whatsapp: { ready: boolean; inbound: boolean; to: string }; ai?: { ready: boolean }; cron: { ready: boolean; last: { at: number; res: Record<string, string> } | null } };

const Pill = ({ ok, children }: { ok: boolean | 'part'; children: React.ReactNode }) => <span className={`cpill ${ok === true ? 'ok' : ok === 'part' ? 'part' : ''}`}><i />{children}</span>;
const api = (p: string, init?: RequestInit) => fetch(`${BASE}/api/${p}`, { cache: 'no-store', ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) } });

function Steps({ children }: { children: React.ReactNode }) { return <ol className="csteps">{children}</ol>; }

export default function Connections() {
  const [st, setSt] = useState<St | null>(null);
  const load = () => api('connections').then((r) => r.json()).then(setSt).catch(() => {});
  const [origin, setOrigin] = useState('https://www.oriolhuguet.com');
  useEffect(() => { load(); setOrigin(location.origin); }, []);

  // --- Google Calendar
  const [name, setName] = useState(''); const [url, setUrl] = useState(''); const [busy, setBusy] = useState(''); const [msg, setMsg] = useState('');
  const saveCals = async (list: Cal[]) => {
    setBusy('cal'); setMsg('');
    const r = await api('connections', { method: 'PUT', body: JSON.stringify({ calendars: list.filter((c) => !c.fromEnv).map((c) => ({ id: c.id, name: c.name, url: c.url.includes('…') ? '' : c.url, color: c.color })) }) });
    setBusy(''); if (!r.ok) setMsg('No se ha podido guardar.'); refreshGcal(); await load();
  };
  const addCal = async () => {
    const u = url.trim();
    if (!/^(https|webcal):\/\/calendar\.google\.com\/calendar\/ical\//i.test(u) && !/\.ics(\?|$)/i.test(u)) { setMsg('Ese enlace no parece la «Dirección secreta en formato iCal». Debe empezar por https://calendar.google.com/calendar/ical/…'); return; }
    await saveCals([...(st?.calendars || []), { id: '', name: name.trim() || 'Mi calendario', url: u, color: '' }]);
    setName(''); setUrl('');
  };

  // --- Probar órdenes (lo mismo que WhatsApp)
  const [chat, setChat] = useState<{ me: boolean; t: string }[]>([]); const [line, setLine] = useState(''); const box = useRef<HTMLDivElement>(null);
  const send = async (txt = line) => {
    if (!txt.trim()) return; setLine(''); setChat((c) => [...c, { me: true, t: txt }]);
    const r = await api('connections', { method: 'POST', body: JSON.stringify({ text: txt }) }).then((x) => x.json()).catch(() => ({ reply: 'Error de conexión' }));
    setChat((c) => [...c, { me: false, t: r.reply || r.error }]);
    setTimeout(() => box.current?.scrollTo({ top: 1e6, behavior: 'smooth' }), 30);
  };

  // --- Informe diario
  const [prefs, setPrefs] = useStore<{ email: boolean; whatsapp: boolean }>('conn:report', { email: true, whatsapp: true });
  const [prev, setPrev] = useState<{ html: string; text: string } | null>(null); const [sent, setSent] = useState('');
  const sendNow = async (via: string) => {
    setBusy(via); setSent('');
    const r = await api('report', { method: 'POST', body: JSON.stringify({ via }) }).then((x) => x.json()).catch(() => ({ ok: false, error: 'Error de conexión' }));
    setBusy(''); setSent(r.ok ? `Enviado por ${via === 'email' ? 'email' : 'WhatsApp'} ✓` : `No se ha enviado: ${r.error}`);
  };

  const cals = st?.calendars || [];
  const calOk = cals.some((c) => c.ok);

  return (
    <>
      <PageHead title="Conexiones" />
      <div className="conn-sum">
        <div className={`cs ${calOk ? 'ok' : ''}`}><Icon d={ICONS.planning} size={20} /><b>Google Calendar</b><span>{!st ? '…' : calOk ? `${cals.filter((c) => c.ok).length} conectado${cals.length > 1 ? 's' : ''}` : 'Sin conectar'}</span></div>
        <div className={`cs ${st?.whatsapp.ready && st.whatsapp.inbound ? 'ok' : ''}`}><Icon d={ICONS.chat} size={20} /><b>WhatsApp</b><span>{!st ? '…' : st.whatsapp.ready && st.whatsapp.inbound ? 'Conectado' : 'Sin conectar'}</span></div>
        <div className={`cs ${st?.cron.ready && (st.email.ready || st.whatsapp.ready) ? 'ok' : ''}`}><Icon d={ICONS.mail} size={20} /><b>Informe diario</b><span>{!st ? '…' : st.cron.ready && (st.email.ready || st.whatsapp.ready) ? 'Cada mañana' : 'Sin activar'}</span></div>
      </div>

      <section className="card conn">
        <header className="card-h"><h3><span className="chipi" style={{ ['--c' as any]: '#2563eb', width: 32, height: 32 }}><Icon d={ICONS.planning} size={18} stroke={2} /></span>Google Calendar</h3>
          <Pill ok={calOk}>{calOk ? 'Leyendo tus eventos' : 'Sin conectar'}</Pill></header>
        <div className="card-b">
          <p className="cdesc">Tus eventos de Google aparecen solos en <b>Inicio</b>, en <b>Agenda → Calendario</b>, en el <b>buscador</b> y en tu <b>informe diario</b>. Incluye los eventos que se repiten y se actualiza cada pocos minutos. Es solo lectura: lo que crees en Google aparece aquí; para crear eventos en Google usa el icono de calendario de cada evento del panel.</p>
          {cals.map((c) => (
            <div key={c.id} className="crow"><i className="cdot" style={{ background: c.color }} /><div className="crow-t"><b>{c.name}</b><small>{c.ok ? `${c.count} eventos en los próximos 7 días` : c.error || 'Comprobando…'}</small></div>
              <Pill ok={!!c.ok}>{c.ok ? 'OK' : 'Error'}</Pill>
              {!c.fromEnv && <button className="it-a it-x" aria-label={`Quitar ${c.name}`} onClick={() => confirm(`¿Desconectar «${c.name}»?`) && saveCals(cals.filter((x) => x.id !== c.id))}>✕</button>}</div>
          ))}
          <div className="cadd">
            <input className="input" placeholder="Nombre (p. ej. Personal, Play Balor)" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="input" placeholder="Pega aquí la «Dirección secreta en formato iCal»" value={url} onChange={(e) => setUrl(e.target.value)} />
            <Btn variant="primary" onClick={addCal} disabled={busy === 'cal' || !url.trim()}>{busy === 'cal' ? 'Conectando…' : 'Conectar'}</Btn>
          </div>
          {msg && <p className="cmsg bad">{msg}</p>}
          <details className="chow"><summary>Cómo conseguir el enlace (1 minuto, desde el ordenador)</summary>
            <Steps>
              <li>Abre <a href="https://calendar.google.com/calendar/r/settings" target="_blank" rel="noopener noreferrer">Google Calendar → Configuración</a>.</li>
              <li>En la columna izquierda, en «Configuración de mis calendarios», pulsa tu calendario.</li>
              <li>Baja hasta <b>Integrar el calendario</b> y copia la <b>Dirección secreta en formato iCal</b> (termina en <code>basic.ics</code>).</li>
              <li>Pégala arriba y pulsa Conectar. Repite con cada calendario que quieras ver (trabajo, Play Balor…).</li>
            </Steps>
            <p className="muted small">Ese enlace es privado: queda guardado solo en el servidor del panel y no se muestra entero en ningún sitio. Si algún día lo compartes por error, en esa misma pantalla de Google puedes «Restablecer» y crear uno nuevo.</p>
          </details>
        </div>
      </section>

      <section className="card conn">
        <header className="card-h"><h3><span className="chipi" style={{ ['--c' as any]: '#d97706', width: 32, height: 32 }}><Icon d={ICONS.brain} size={18} stroke={2} /></span>Chat con IA</h3>
          <Pill ok={st?.ai?.ready ? true : false}>{st?.ai?.ready ? 'Activado' : 'Sin activar'}</Pill></header>
        <div className="card-b">
        <p className="cdesc">Con la IA (Claude), el chat del panel y WhatsApp entienden cualquier forma de decirlo: «ayer me fundí 20 pavos en una cena con Marta y el jueves tengo dentista a las 10» y lo apunta todo. Sin ella, el chat funciona igual con frases tipo «gasto 20 comida».</p>
        {!st?.ai?.ready && <Steps>
          <li>Entra en <b>platform.claude.com</b> con tu cuenta (es la consola de desarrolladores de Anthropic, distinta de claude.ai), añade un método de pago y crea una <b>API key</b> en «API keys».</li>
          <li>En Vercel → proyecto <b>oriolhuguet-dashboard</b> → Settings → Environment Variables, añade <code>ANTHROPIC_API_KEY</code> con esa clave (marcada como Sensitive, entorno Production).</li>
          <li>Vuelve a publicar el panel (Deployments → Redeploy) y abre el chat: verás la etiqueta <b>IA</b>.</li>
        </Steps>}
        <p className="muted small">Se cobra por uso. Con un uso personal normal suele ser poco; puedes poner un límite de gasto en la consola. El panel además limita el chat a 120 mensajes por hora.</p>
        </div>
      </section>

      <section className="card conn">
        <header className="card-h"><h3><span className="chipi" style={{ ['--c' as any]: '#16a34a', width: 32, height: 32 }}><Icon d={ICONS.chat} size={18} stroke={2} /></span>WhatsApp</h3>
          <Pill ok={st?.whatsapp.ready && st.whatsapp.inbound ? true : st?.whatsapp.ready || st?.whatsapp.inbound ? 'part' : false}>{st?.whatsapp.ready && st.whatsapp.inbound ? `Conectado a ${st.whatsapp.to}` : 'Sin conectar'}</Pill></header>
        <div className="card-b">
          <p className="cdesc">Escribe a tu número del panel como a un amigo y se apunta solo: <b>«gasto 12 comida»</b>, <b>«tarea llamar al club mañana»</b>, <b>«evento viernes 18:30 Recomed»</b>, <b>«hábito leer»</b>, <b>«peso 78,4»</b>… Y pregúntale <b>«hoy»</b> o <b>«semana»</b> para recibir tu agenda.</p>
          <div className="wa">
            <div className="wa-h"><span className="wa-av"><img src="/dashboard/logo-oh-mark.svg" alt="" width={18} /></span><div><b>Mi panel</b><small>Pruébalo aquí: funciona igual que por WhatsApp</small></div></div>
            <div className="wa-b" ref={box}>
              {!chat.length && <div className="wa-tips">{['gasto 8,50 comida menú del día', 'tarea enviar factura el viernes', 'evento mañana 10:00 reunión Recomed', 'hoy', 'ayuda'].map((x) => <button key={x} type="button" onClick={() => send(x)}>{x}</button>)}</div>}
              {chat.map((m, i) => <div key={i} className={`wa-m ${m.me ? 'me' : ''}`}>{m.t.split('\n').map((l, k) => <span key={k}>{l.replace(/\*/g, '')}<br /></span>)}</div>)}
            </div>
            <form className="wa-f" onSubmit={(e) => { e.preventDefault(); send(); }}><input value={line} onChange={(e) => setLine(e.target.value)} placeholder="Escribe como en WhatsApp…" aria-label="Mensaje" /><button type="submit" aria-label="Enviar"><Icon d="M4 12l16-8-6 16-2-7z" size={18} stroke={2} /></button></form>
          </div>
          <p className="muted small">Ojo: lo que escribas aquí se guarda de verdad en tu panel.</p>
          <details className="chow"><summary>Cómo activarlo en tu WhatsApp</summary>
            <p className="small">WhatsApp no deja que una app lea tus chats personales. Lo que sí permite (gratis para uso personal) es un <b>número del panel</b> con la API oficial de WhatsApp Business: tú le escribes y el panel responde. Pasos:</p>
            <Steps>
              <li>Entra en <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener noreferrer">developers.facebook.com</a> → Crear app → tipo <b>Empresa</b> → añade el producto <b>WhatsApp</b>. Meta te da un número de prueba gratis.</li>
              <li>En «API Setup», añade tu móvil como destinatario y apunta el <b>Phone number ID</b>.</li>
              <li>Crea un token permanente (Business Settings → Usuarios del sistema → Generar token con permiso <code>whatsapp_business_messaging</code>).</li>
              <li>En WhatsApp → Configuración → Webhook pon la URL <code>{origin}/dashboard/api/whatsapp</code>, inventa un «Verify token» y suscríbete a <b>messages</b>.</li>
              <li>En Vercel (proyecto oriolhuguet-dashboard → Settings → Environment Variables) añade: <code>WA_TOKEN</code>, <code>WA_PHONE_ID</code>, <code>WA_TO</code> (tu móvil, p. ej. 34600111222), <code>WA_VERIFY_TOKEN</code> y <code>WA_APP_SECRET</code> (App settings → Basic → App secret). Redeploy.</li>
            </Steps>
            <p className="muted small">Solo se aceptan mensajes de tu número y firmados por Meta.</p>
          </details>
        </div>
      </section>

      <section className="card conn">
        <header className="card-h"><h3><span className="chipi" style={{ ['--c' as any]: '#d97706', width: 32, height: 32 }}><Icon d={ICONS.mail} size={18} stroke={2} /></span>Informe diario</h3>
          <Pill ok={st?.cron.ready && (st.email.ready || st.whatsapp.ready) ? true : false}>{st?.cron.ready && (st.email.ready || st.whatsapp.ready) ? 'Cada mañana a las 7–8 h' : 'Sin activar'}</Pill></header>
        <div className="card-b">
          <p className="cdesc">Cada mañana te llega tu día: agenda de Google y del panel, tareas para hoy y vencidas, cómo fueron los hábitos ayer, cumpleaños y cobros de la semana y el dinero del mes.</p>
          <div className="row" style={{ flexWrap: 'wrap', gap: 10 }}>
            <Btn variant="primary" onClick={async () => { const r = await api('report').then((x) => x.json()); setPrev(r); }}>Ver el informe de hoy</Btn>
            <label className="ctog"><input type="checkbox" checked={prefs.email} onChange={(e) => setPrefs({ ...prefs, email: e.target.checked })} />Por email {st?.email.ready ? <small>({st.email.to})</small> : <small>(sin configurar)</small>}</label>
            <label className="ctog"><input type="checkbox" checked={prefs.whatsapp} onChange={(e) => setPrefs({ ...prefs, whatsapp: e.target.checked })} />Por WhatsApp {st?.whatsapp.ready ? '' : <small>(sin configurar)</small>}</label>
          </div>
          <div className="row" style={{ marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
            <Btn sm disabled={!st?.email.ready || !!busy} onClick={() => sendNow('email')}>{busy === 'email' ? 'Enviando…' : 'Enviármelo ahora por email'}</Btn>
            <Btn sm disabled={!st?.whatsapp.ready || !!busy} onClick={() => sendNow('whatsapp')}>{busy === 'whatsapp' ? 'Enviando…' : 'Enviármelo ahora por WhatsApp'}</Btn>
            {sent && <span className="small">{sent}</span>}
          </div>
          {st?.cron.last && <p className="muted small">Último envío automático: {new Date(st.cron.last.at).toLocaleString('es-ES')} · {Object.entries(st.cron.last.res).map(([k, v]) => `${k}: ${v}`).join(' · ') || 'sin canales'}</p>}
          <details className="chow"><summary>Cómo activar el email</summary>
            <Steps>
              <li>En tu cuenta de Google activa la <a href="https://myaccount.google.com/signinoptions/two-step-verification" target="_blank" rel="noopener noreferrer">verificación en dos pasos</a> (si no la tienes).</li>
              <li>Crea una <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer">contraseña de aplicación</a> llamada «Panel». Son 16 letras.</li>
              <li>En Vercel (oriolhuguet-dashboard → Environment Variables) añade <code>GMAIL_USER</code> (tu Gmail), <code>GMAIL_APP_PASSWORD</code> (las 16 letras) y <code>CRON_SECRET</code> (una frase larga cualquiera). Redeploy.</li>
            </Steps>
          </details>
        </div>
      </section>

      <section className="card conn honest">
        <div className="card-b">
          <b>Lo que no se puede conectar (y por qué)</b>
          <ul className="small">
            <li><b>Leer tus chats personales de WhatsApp:</b> WhatsApp no lo permite a ninguna app. Por eso el panel tiene su propio número: lo que le escribes, se apunta.</li>
            <li><b>Tus cuentas del banco:</b> se puede en el futuro con un agregador bancario (PSD2), pero requiere darse de alta en uno; mientras tanto, «gasto 12 comida» por WhatsApp es lo más rápido.</li>
            <li><b>Crear eventos directamente en Google:</b> necesita que des permiso de escritura con tu cuenta de Google (OAuth). Es el siguiente paso si lo quieres.</li>
          </ul>
        </div>
      </section>

      <Modal open={!!prev} onClose={() => setPrev(null)} title="Tu informe de hoy" footer={<Btn onClick={() => setPrev(null)}>Cerrar</Btn>}>
        <div style={{ gridColumn: '1/-1' }}>{prev && <iframe title="Informe" className="rep-f" srcDoc={prev.html} />}</div>
      </Modal>
    </>
  );
}
