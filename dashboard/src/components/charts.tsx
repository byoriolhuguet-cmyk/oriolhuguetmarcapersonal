'use client';
import { eur } from '@/lib/util';

export function LineChart({ data, height = 150, fmt = (n: number) => String(Math.round(n * 10) / 10), color = 'var(--accent)' }: { data: { x: string; y: number }[]; height?: number; fmt?: (n: number) => string; color?: string }) {
  if (data.length < 2) return <div className="muted small" style={{ padding: '24px 0' }}>Añade al menos 2 registros para ver la gráfica.</div>;
  const ys = data.map((d) => d.y); let lo = Math.min(...ys), hi = Math.max(...ys); if (lo === hi) { lo -= 1; hi += 1; }
  const W = 600, H = height, pad = 6;
  const pts = data.map((d, i) => [pad + (i / (data.length - 1)) * (W - pad * 2), H - pad - ((d.y - lo) / (hi - lo)) * (H - pad * 2)]);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" role="img">
        <path d={`${path} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`} fill={color} opacity=".1" />
        <path d={path} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="row between tiny muted"><span>{data[0].x} · {fmt(data[0].y)}</span><span>mín {fmt(lo)} · máx {fmt(hi)}</span><span>{data[data.length - 1].x} · {fmt(data[data.length - 1].y)}</span></div>
    </div>
  );
}
export function BarPairs({ data }: { data: { label: string; a: number; b: number }[] }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.a, d.b]));
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${data.length},1fr)`, gap: 10, alignItems: 'end', height: 140 }}>
        {data.map((d) => (
          <div key={d.label} style={{ display: 'flex', gap: 3, alignItems: 'end', height: '100%' }} title={`${d.label}: ingresos ${eur(d.a)} · gastos ${eur(d.b)}`}>
            <i style={{ flex: 1, height: `${(d.a / max) * 100}%`, background: 'var(--olive)', borderRadius: '4px 4px 0 0', minHeight: 2 }} />
            <i style={{ flex: 1, height: `${(d.b / max) * 100}%`, background: 'var(--accent)', borderRadius: '4px 4px 0 0', minHeight: 2 }} />
          </div>))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${data.length},1fr)`, gap: 10 }} className="tiny muted">{data.map((d) => <span key={d.label} style={{ textAlign: 'center' }}>{d.label}</span>)}</div>
      <div className="row tiny muted" style={{ marginTop: 6 }}><span style={{ color: 'var(--olive)' }}>■ Ingresos</span><span style={{ color: 'var(--accent)' }}>■ Gastos</span></div>
    </div>
  );
}
const PAL = ['var(--accent)', 'var(--olive)', 'var(--sand)', 'var(--sky)', 'var(--plum)', '#8a8a8a'];
export function Donut({ data, fmt = eur }: { data: { label: string; value: number }[]; fmt?: (n: number) => string }) {
  const tot = data.reduce((s, d) => s + d.value, 0);
  if (!tot) return <div className="muted small">Sin datos todavía.</div>;
  let acc = 0; const R = 42, C = 2 * Math.PI * R;
  return (
    <div className="row" style={{ gap: 18, alignItems: 'center' }}>
      <svg viewBox="0 0 100 100" width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
        {data.map((d, i) => { const len = (d.value / tot) * C; const el = <circle key={d.label} r={R} cx="50" cy="50" fill="none" stroke={PAL[i % 6]} strokeWidth="14" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} />; acc += len; return el; })}
      </svg>
      <div className="small">{data.map((d, i) => <div key={d.label}><span style={{ color: PAL[i % 6] }}>■</span> {d.label} · <b>{fmt(d.value)}</b> <span className="muted">({Math.round((d.value / tot) * 100)}%)</span></div>)}</div>
    </div>
  );
}
export function Radar({ data, max = 10 }: { data: { label: string; value: number }[]; max?: number }) {
  const n = data.length; if (n < 3) return <div className="muted small">Añade al menos 3 áreas.</div>;
  const c = 150, R = 100; const pt = (i: number, r: number) => [c + r * Math.sin((2 * Math.PI * i) / n), c - r * Math.cos((2 * Math.PI * i) / n)];
  const poly = data.map((d, i) => pt(i, (Math.min(max, d.value) / max) * R).join(',')).join(' ');
  return (
    <svg viewBox="0 0 300 300" width="100%" style={{ maxWidth: 360 }}>
      {[0.25, 0.5, 0.75, 1].map((k) => <polygon key={k} points={data.map((_, i) => pt(i, R * k).join(',')).join(' ')} fill="none" stroke="var(--line)" />)}
      {data.map((_, i) => <line key={i} x1={c} y1={c} x2={pt(i, R)[0]} y2={pt(i, R)[1]} stroke="var(--line)" />)}
      <polygon points={poly} fill="var(--accent)" fillOpacity=".25" stroke="var(--accent)" strokeWidth="2" />
      {data.map((d, i) => { const [x, y] = pt(i, R + 20); return <text key={i} x={x} y={y} fontSize="10" textAnchor="middle" dominantBaseline="middle" fill="var(--muted)">{d.label}</text>; })}
    </svg>
  );
}
