'use client';
import { eur } from '@/lib/util';

/** Hueco amable para un gráfico sin datos */
export function ChartEmpty({ children }: { children: React.ReactNode }) {
  return <div className="chart-empty"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2" /></svg><span>{children}</span></div>;
}

export function LineChart({ data, height = 150, fmt = (n: number) => String(Math.round(n * 10) / 10), color = 'var(--area)' }: { data: { x: string; y: number }[]; height?: number; fmt?: (n: number) => string; color?: string }) {
  if (data.length < 2) return <ChartEmpty>Cuando tengas 2 registros verás aquí tu evolución.</ChartEmpty>;
  const ys = data.map((d) => d.y); let lo = Math.min(...ys), hi = Math.max(...ys); if (lo === hi) { lo -= 1; hi += 1; }
  const W = 600, H = height, pad = 6;
  const pts = data.map((d, i) => [pad + (i / (data.length - 1)) * (W - pad * 2), H - pad - ((d.y - lo) / (hi - lo)) * (H - pad * 2)]);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" role="img">
        <defs><linearGradient id="lcg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".28" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        <path d={`${path} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`} fill="url(#lcg)" />
        <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="row between tiny muted"><span>{data[0].x} · {fmt(data[0].y)}</span><span>mín {fmt(lo)} · máx {fmt(hi)}</span><span>{data[data.length - 1].x} · {fmt(data[data.length - 1].y)}</span></div>
    </div>
  );
}
export function BarPairs({ data }: { data: { label: string; a: number; b: number }[] }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.a, d.b]));
  if (!data.some((d) => d.a || d.b)) return <ChartEmpty>Apunta ingresos y gastos y aquí verás cómo evoluciona cada mes.</ChartEmpty>;
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${data.length},1fr)`, gap: 10, alignItems: 'end', height: 140 }}>
        {data.map((d) => (
          <div key={d.label} style={{ display: 'flex', gap: 3, alignItems: 'end', height: '100%' }} title={`${d.label}: ingresos ${eur(d.a)} · gastos ${eur(d.b)}`}>
            <i style={{ flex: 1, height: `${(d.a / max) * 100}%`, background: 'linear-gradient(180deg,#34d399,#059669)', borderRadius: '6px 6px 2px 2px', minHeight: 3 }} />
            <i style={{ flex: 1, height: `${(d.b / max) * 100}%`, background: 'linear-gradient(180deg,#fb7185,#e11d48)', borderRadius: '6px 6px 2px 2px', minHeight: 3 }} />
          </div>))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${data.length},1fr)`, gap: 10 }} className="tiny muted">{data.map((d) => <span key={d.label} style={{ textAlign: 'center' }}>{d.label}</span>)}</div>
      <div className="row tiny muted" style={{ marginTop: 6 }}><span style={{ color: '#059669' }}>● Ingresos</span><span style={{ color: '#e11d48' }}>● Gastos</span></div>
    </div>
  );
}
const PAL = ['#2563eb', '#059669', '#f59e0b', '#e11d48', '#7c3aed', '#0891b2'];
export function Donut({ data, fmt = eur }: { data: { label: string; value: number }[]; fmt?: (n: number) => string }) {
  const tot = data.reduce((s, d) => s + d.value, 0);
  if (!tot) return <ChartEmpty>Aún no hay datos para este gráfico.</ChartEmpty>;
  let acc = 0; const R = 42, C = 2 * Math.PI * R;
  return (
    <div className="row" style={{ gap: 18, alignItems: 'center' }}>
      <svg viewBox="0 0 100 100" width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
        {data.map((d, i) => { const len = (d.value / tot) * C; const el = <circle key={d.label} r={R} cx="50" cy="50" fill="none" stroke={PAL[i % 6]} strokeWidth="16" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} />; acc += len; return el; })}
      </svg>
      <div className="small">{data.map((d, i) => <div key={d.label}><span style={{ color: PAL[i % 6] }}>■</span> {d.label} · <b>{fmt(d.value)}</b> <span className="muted">({Math.round((d.value / tot) * 100)}%)</span></div>)}</div>
    </div>
  );
}
export function Radar({ data, max = 10 }: { data: { label: string; value: number }[]; max?: number }) {
  const n = data.length; if (n < 3) return <ChartEmpty>Añade al menos 3 áreas para ver tu rueda.</ChartEmpty>;
  const c = 150, R = 100; const pt = (i: number, r: number) => [c + r * Math.sin((2 * Math.PI * i) / n), c - r * Math.cos((2 * Math.PI * i) / n)];
  const poly = data.map((d, i) => pt(i, (Math.min(max, d.value) / max) * R).join(',')).join(' ');
  return (
    <svg viewBox="0 0 300 300" width="100%" style={{ maxWidth: 360 }}>
      {[0.25, 0.5, 0.75, 1].map((k) => <polygon key={k} points={data.map((_, i) => pt(i, R * k).join(',')).join(' ')} fill="none" stroke="var(--line)" />)}
      {data.map((_, i) => <line key={i} x1={c} y1={c} x2={pt(i, R)[0]} y2={pt(i, R)[1]} stroke="var(--line)" />)}
      <polygon points={poly} fill="var(--area)" fillOpacity=".22" stroke="var(--area)" strokeWidth="2.5" strokeLinejoin="round" />
      {data.map((d, i) => { const [x, y] = pt(i, R + 20); return <text key={i} x={x} y={y} fontSize="10" textAnchor="middle" dominantBaseline="middle" fill="var(--muted)">{d.label}</text>; })}
    </svg>
  );
}
