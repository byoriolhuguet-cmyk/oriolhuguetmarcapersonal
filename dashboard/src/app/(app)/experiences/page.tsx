'use client';
import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { uid, safeUrl } from '@/lib/util';
import { PageHead, Tabs, Card, Btn, Modal } from '@/components/ui';
import RecordList, { FieldT } from '@/components/RecordList';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false, loading: () => <div className="map" /> });
const CATS = ['Bucket list', 'Viaje', 'Restaurante', 'Lugar por conocer', 'Experiencia'];
const COLORS: Record<string, string> = { 'Bucket list': '#00215e', Viaje: '#0a6fb8', Restaurante: '#ffc72c', 'Lugar por conocer': '#1f7a4d', Experiencia: '#7a3e9d' };
const FIELDS: FieldT[] = [
  { key: 'name', label: 'Nombre' }, { key: 'category', label: 'Categoría', type: 'select', options: CATS, def: 'Bucket list' },
  { key: 'status', label: 'Estado', type: 'select', options: ['Pendiente', 'Planificado', 'Hecho'], def: 'Pendiente' }, { key: 'place', label: 'Lugar / ciudad / país' },
  { key: 'date', label: 'Fecha', type: 'date' }, { key: 'rating', label: 'Valoración', type: 'rating' },
  { key: 'lat', label: 'Latitud', type: 'number' }, { key: 'lng', label: 'Longitud', type: 'number' },
  { key: 'url', label: 'Enlace de Google Maps', type: 'url' }, { key: 'notes', label: 'Notas', type: 'long' },
];
function fromGmaps(u: string) { const m = u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || u.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/); return m ? { lat: Number(m[1]), lng: Number(m[2]) } : null; }

function MapTab() {
  const [rows, setRows] = useStore<any[]>('exp:places', []);
  const [cat, setCat] = useState(''); const [focus, setFocus] = useState<any>(null);
  const [draft, setDraft] = useState<any>(null); const [q, setQ] = useState(''); const [msg, setMsg] = useState('');
  const pins = useMemo(() => rows.filter((r) => r.lat !== '' && r.lat !== undefined && r.lng !== '' && (!cat || r.category === cat)).map((r) => ({ id: r.id, name: r.name, lat: Number(r.lat), lng: Number(r.lng), color: COLORS[r.category] || '#888', sub: r.category })), [rows, cat]);
  const add = (lat: number, lng: number, name = '') => setDraft({ id: uid(), _c: Date.now(), name, category: cat || 'Bucket list', status: 'Pendiente', lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)), place: '', notes: '' });
  async function search() {
    setMsg('');
    const g = fromGmaps(q); if (g) { setFocus(g); add(g.lat, g.lng); return; }
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`); const j = await r.json();
      if (!j[0]) return setMsg('No encontrado.'); const p = { lat: Number(j[0].lat), lng: Number(j[0].lon) }; setFocus(p); add(p.lat, p.lng, q);
    } catch { setMsg('Error de búsqueda.'); }
  }
  return (
    <div className="stack">
      <div className="toolbar">
        <input className="input" style={{ maxWidth: 420 }} placeholder="Buscar un sitio o pegar un enlace de Google Maps…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && q && search()} />
        <Btn onClick={search} disabled={!q}>Buscar y fijar pin</Btn><span className="small muted">{msg || 'O haz clic en el mapa para fijar un pin.'}</span>
        <span style={{ flex: 1 }} />
        <select className="sel" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">Todas las categorías</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <MapView pins={pins} focus={focus} onPick={(la, ln) => add(la, ln)} onPin={(id) => setDraft(rows.find((r) => r.id === id))} />
      <div className="row small">{CATS.map((c) => <span key={c}><span style={{ color: COLORS[c] }}>●</span> {c}</span>)}</div>
      <Modal open={!!draft} onClose={() => setDraft(null)} title={rows.some((r) => r.id === draft?.id) ? 'Editar pin' : 'Nuevo pin'}
        footer={<>{rows.some((r) => r.id === draft?.id) && <Btn variant="danger" style={{ marginRight: 'auto' }} onClick={() => { setRows((a) => a.filter((r) => r.id !== draft.id)); setDraft(null); }}>Eliminar</Btn>}<Btn onClick={() => setDraft(null)}>Cancelar</Btn><Btn variant="primary" onClick={() => { if (!draft.name?.trim()) return; setRows((a) => (a.some((r) => r.id === draft.id) ? a.map((r) => (r.id === draft.id ? draft : r)) : [draft, ...a])); setDraft(null); }}>Guardar</Btn></>}>
        {draft && (<>
          <label className="field full"><span>Nombre</span><input className="input" autoFocus value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
          <label className="field"><span>Categoría</span><select className="sel" style={{ width: '100%' }} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="field"><span>Estado</span><select className="sel" style={{ width: '100%' }} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>{['Pendiente', 'Planificado', 'Hecho'].map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="field full"><span>Notas</span><textarea className="ta" value={draft.notes || ''} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} /></label>
          <div className="field full small muted">📍 {draft.lat}, {draft.lng} {safeUrl(draft.url) && <a href={safeUrl(draft.url)} target="_blank" rel="noopener noreferrer">· abrir en Google Maps ↗</a>} · <a href={`https://www.google.com/maps/search/?api=1&query=${draft.lat},${draft.lng}`} target="_blank" rel="noopener noreferrer">ver en Google Maps ↗</a></div>
        </>)}
      </Modal>
    </div>
  );
}
export default function Experiences() {
  const list = (cat: string, label: string) => ({ id: cat, label, node: <RecordList storeKey="exp:places" titleField="name" fields={FIELDS} fixed={{ category: cat }} columns={['name', 'place', 'status', 'date', 'rating']} groupBy="status" filters={['status']} addLabel="Añadir" /> });
  return (
    <>
      <PageHead n="10" title="Experiencias" sub="Mapa con pins, bucket list, viajes, restaurantes y lugares." />
      <Tabs tabs={[
        { id: 'map', label: 'Mapa', node: <MapTab /> },
        list('Bucket list', 'Bucket list'), list('Viaje', 'Viajes'), list('Restaurante', 'Restaurantes'), list('Lugar por conocer', 'Lugares por conocer'), list('Experiencia', 'Experiencias pendientes'),
        { id: 'all', label: 'Todo', node: <RecordList storeKey="exp:places" titleField="name" fields={FIELDS} columns={['name', 'category', 'place', 'status', 'rating']} filters={['category', 'status']} addLabel="Añadir" /> },
      ]} />
    </>
  );
}
