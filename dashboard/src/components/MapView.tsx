'use client';
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export type Pin = { id: string; name: string; lat: number; lng: number; color: string; sub?: string };
export default function MapView({ pins, onPick, onPin, focus }: { pins: Pin[]; onPick?: (lat: number, lng: number) => void; onPin?: (id: string) => void; focus?: { lat: number; lng: number } | null }) {
  const el = useRef<HTMLDivElement>(null); const map = useRef<L.Map | null>(null); const layer = useRef<L.LayerGroup | null>(null);
  const cb = useRef({ onPick, onPin }); cb.current = { onPick, onPin };
  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { center: [41.39, 2.17], zoom: 3, worldCopyJump: true });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { attribution: '© OpenStreetMap · © CARTO', maxZoom: 19 }).addTo(m);
    m.on('click', (e) => cb.current.onPick?.(e.latlng.lat, e.latlng.lng));
    layer.current = L.layerGroup().addTo(m); map.current = m;
    return () => { m.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    const g = layer.current; if (!g || !map.current) return;
    g.clearLayers();
    pins.forEach((p) => {
      const icon = L.divIcon({ className: '', html: `<div class="pin" style="background:${p.color}"></div>`, iconSize: [14, 14], iconAnchor: [7, 7] });
      const mk = L.marker([p.lat, p.lng], { icon }).addTo(g);
      const tip = document.createElement('div'); tip.textContent = p.name + (p.sub ? ` · ${p.sub}` : '');
      mk.bindTooltip(tip); mk.on('click', (e) => { L.DomEvent.stopPropagation(e); cb.current.onPin?.(p.id); });
    });
  }, [pins]);
  useEffect(() => { if (focus && map.current) map.current.setView([focus.lat, focus.lng], 12); }, [focus]);
  return <div ref={el} className="map" />;
}
