'use client';
import { useStore } from '@/lib/store';
import { eur, num, sum, monthOf, today, MONTHS, fdateY, daysBetween } from '@/lib/util';
import { Tx, monthTotals, lastMonths, netWorth, sumBy } from '@/lib/fin';
import { PageHead, Tabs, Card, Stat, Progress, Btn } from '@/components/ui';
import RecordList from '@/components/RecordList';
import { BarPairs, Donut, LineChart } from '@/components/charts';

const CATS = ['Nómina', 'Negocio', 'Freelance', 'Inversiones', 'Vivienda', 'Comida', 'Transporte', 'Ocio', 'Salud', 'Formación', 'Suscripciones', 'Ropa', 'Viajes', 'Otros'];

function Overview() {
  const [tx] = useStore<Tx[]>('fin:tx', []); const [assets] = useStore<any[]>('fin:assets', []); const [sav] = useStore<any[]>('fin:sav', []);
  const [inv] = useStore<any[]>('fin:inv', []); const [debts] = useStore<any[]>('fin:debts', []);
  const ym = monthOf(today()); const mt = monthTotals(tx, ym);
  const months = lastMonths(6).map((m) => ({ label: MONTHS[Number(m.slice(5)) - 1].slice(0, 3), ...(() => { const t = monthTotals(tx, m); return { a: t.inc, b: t.exp }; })() }));
  const byCat = Object.entries(tx.filter((t) => t.type === 'Gasto' && monthOf(t.date) === ym).reduce((a: any, t) => ({ ...a, [t.category || 'Otros']: (a[t.category || 'Otros'] || 0) + Number(t.amount) }), {})).map(([label, value]) => ({ label, value: value as number })).sort((a, b) => b.value - a.value).slice(0, 6);
  return (
    <div className="stack">
      {!tx.length && <div className="onboard"><div><b>Empieza apuntando tu primer movimiento</b><span>Cada gasto o ingreso que apuntes aparece aquí en gráficos. También puedes apuntarlos en un segundo desde Inicio.</span></div><a className="btn primary" href="#tx">Apuntar movimiento</a></div>}
      <div className="grid g4">
        <Stat label="Patrimonio neto" value={eur(netWorth(assets, sav, inv, debts))} />
        <Stat label="Ingresos del mes" value={eur(mt.inc)} />
        <Stat label="Gastos del mes" value={eur(mt.exp)} />
        <Stat label="Balance / ahorro" value={eur(mt.bal)} sub={`${Math.round(mt.rate)}% de tasa de ahorro`} tone={mt.bal >= 0 ? 'pos' : 'neg'} />
      </div>
      <div className="grid g2"><Card title="Últimos 6 meses"><BarPairs data={months} /></Card><Card title="Gasto por categoría (mes)"><Donut data={byCat} /></Card></div>
    </div>
  );
}
function Budget() {
  const [tx] = useStore<Tx[]>('fin:tx', []); const ym = monthOf(today());
  const spent = (c: string) => sum(tx.filter((t) => t.type === 'Gasto' && t.category === c && monthOf(t.date) === ym).map((t) => t.amount));
  return <RecordList storeKey="fin:budget" titleField="category" title="Presupuesto mensual" subtitle="Límite por categoría frente a lo gastado este mes."
    fields={[{ key: 'category', label: 'Categoría', type: 'select', options: CATS }, { key: 'limit', label: 'Límite mensual', type: 'money' }]} columns={['category', 'limit']} sort={{ key: 'category', dir: 'asc' }}
    extraCols={[{ label: 'Gastado', render: (r) => eur(spent(r.category)) }, { label: 'Uso', render: (r) => { const p = r.limit ? (spent(r.category) / r.limit) * 100 : 0; return <div style={{ minWidth: 110 }}><Progress value={p} ok={false} /><span className="tiny" style={{ color: p > 100 ? 'var(--danger)' : 'var(--muted)' }}>{Math.round(p)}%</span></div>; } }]}
    summary={(rows) => <div className="grid g3"><Stat label="Presupuesto total" value={eur(sumBy(rows, 'limit'))} /><Stat label="Gastado (categorías con límite)" value={eur(sum(rows.map((r) => spent(r.category))))} /><Stat label="Disponible" value={eur(sumBy(rows, 'limit') - sum(rows.map((r) => spent(r.category))))} /></div>} />;
}
function NetWorth() {
  const [assets] = useStore<any[]>('fin:assets', []); const [sav] = useStore<any[]>('fin:sav', []); const [inv] = useStore<any[]>('fin:inv', []); const [debts] = useStore<any[]>('fin:debts', []);
  const [hist, setHist] = useStore<{ date: string; value: number }[]>('fin:nw', []);
  const nw = netWorth(assets, sav, inv, debts);
  return (
    <div className="stack">
      <div className="grid g4"><Stat label="Patrimonio neto" value={eur(nw)} /><Stat label="Activos" value={eur(sumBy(assets, 'value') + sumBy(sav, 'current') + sumBy(inv, 'current'))} sub="cuentas + ahorros + inversiones" /><Stat label="Deudas" value={eur(sumBy(debts, 'balance'))} /><Stat label="Foto de hoy" value={<Btn onClick={() => setHist((h) => [...h.filter((x) => x.date !== today()), { date: today(), value: nw }])}>Guardar</Btn>} sub="Guarda el valor para ver la evolución" /></div>
      <Card title="Evolución"><LineChart data={[...hist].sort((a, b) => (a.date < b.date ? -1 : 1)).map((h) => ({ x: h.date, y: h.value }))} fmt={(n) => eur(n)} /></Card>
      <Card><RecordList storeKey="fin:assets" titleField="name" title="Cuentas y otros activos" subtitle="Los ahorros y las inversiones se suman automáticamente desde sus pestañas."
        fields={[{ key: 'name', label: 'Activo' }, { key: 'kind', label: 'Tipo', type: 'select', options: ['Cuenta bancaria', 'Efectivo', 'Inmueble', 'Negocio / participaciones', 'Vehículo', 'Otro'] }, { key: 'value', label: 'Valor', type: 'money' }]} columns={['name', 'kind', 'value']} /></Card>
    </div>
  );
}
function FI() {
  const [fi, setFi] = useStore<any>('fin:fi', { monthly: 0, swr: 4, ret: 5, contrib: 0 });
  const [tx] = useStore<Tx[]>('fin:tx', []); const [inv] = useStore<any[]>('fin:inv', []); const [sav] = useStore<any[]>('fin:sav', []);
  const cur = sumBy(inv, 'current') + sumBy(sav, 'current');
  const avg = lastMonths(3).reduce((s, m) => s + monthTotals(tx, m).exp, 0) / 3;
  const target = fi.monthly ? (fi.monthly * 12) / ((fi.swr || 4) / 100) : 0;
  const r = (fi.ret || 0) / 100 / 12; let bal = cur, m = 0; const proj = [{ x: 'hoy', y: cur }];
  if (target) { while (bal < target && m < 1200) { bal = bal * (1 + r) + (fi.contrib || 0); m++; if (m % 12 === 0) proj.push({ x: `año ${m / 12}`, y: bal }); } }
  const set = (k: string, v: number) => setFi({ ...fi, [k]: v });
  const F = (k: string, l: string, hint?: string) => <label className="field"><span>{l}</span><input className="input" type="number" step="any" value={fi[k] ?? ''} onChange={(e) => set(k, Number(e.target.value))} />{hint && <span className="tiny muted">{hint}</span>}</label>;
  return (
    <div className="stack">
      <Card title="Parámetros"><div className="grid g4">{F('monthly', 'Gasto mensual deseado (€)', avg ? `Tu media últimos 3 meses: ${eur(avg)}` : undefined)}{F('swr', 'Tasa de retirada segura (%)', 'Regla del 4% = 25× gastos anuales')}{F('ret', 'Rentabilidad anual esperada (%)')}{F('contrib', 'Aportación mensual (€)')}</div></Card>
      <div className="grid g4"><Stat label="Número de independencia" value={target ? eur(target) : '—'} /><Stat label="Capital invertible hoy" value={eur(cur)} sub="inversiones + ahorros" /><Stat label="Progreso" value={target ? `${Math.min(100, Math.round((cur / target) * 100))}%` : '—'} /><Stat label="Años estimados" value={target ? (m >= 1200 ? '∞' : num(m / 12, 1)) : '—'} sub={target && m < 1200 ? `≈ ${new Date().getFullYear() + Math.ceil(m / 12)}` : ''} /></div>
      {target > 0 && <Card title="Proyección"><Progress value={(cur / target) * 100} /><div style={{ height: 10 }} /><LineChart data={proj} fmt={(n) => eur(n)} /></Card>}
    </div>
  );
}

export default function Finance() {
  return (
    <>
      <PageHead n="04" title="Finanzas" sub="Ingresos, presupuesto, patrimonio e independencia financiera." />
      <Tabs tabs={[
        { id: 'ov', label: 'Resumen', node: <Overview /> },
        { id: 'tx', label: 'Ingresos y gastos', node: <RecordList storeKey="fin:tx" titleField="note" sort={{ key: 'date', dir: 'desc' }} fields={[{ key: 'date', label: 'Fecha', type: 'date', def: 'today' }, { key: 'type', label: 'Tipo', type: 'select', options: ['Ingreso', 'Gasto'], def: 'Gasto' }, { key: 'category', label: 'Categoría', type: 'select', options: CATS }, { key: 'amount', label: 'Importe (€)', type: 'money' }, { key: 'note', label: 'Concepto' }]} columns={['date', 'type', 'category', 'amount', 'note']} filters={['type', 'category']} addLabel="Movimiento" summary={(rows) => { const i = sum(rows.filter((r) => r.type === 'Ingreso').map((r) => r.amount)), g = sum(rows.filter((r) => r.type === 'Gasto').map((r) => r.amount)); return <div className="grid g3"><Stat label="Ingresos (filtro)" value={eur(i)} /><Stat label="Gastos (filtro)" value={eur(g)} /><Stat label="Balance" value={eur(i - g)} tone={i - g >= 0 ? 'pos' : 'neg'} /></div>; }} /> },
        { id: 'bud', label: 'Presupuesto', node: <Budget /> },
        { id: 'sav', label: 'Ahorros', node: <RecordList storeKey="fin:sav" titleField="name" fields={[{ key: 'name', label: 'Bolsa de ahorro' }, { key: 'current', label: 'Actual', type: 'money' }, { key: 'target', label: 'Meta', type: 'money' }, { key: 'monthly', label: 'Aportación/mes', type: 'money' }, { key: 'deadline', label: 'Fecha meta', type: 'date' }]} columns={['name', 'current', 'target', 'monthly', 'deadline']} extraCols={[{ label: 'Progreso', render: (r) => <div style={{ minWidth: 110 }}><Progress value={r.target ? (r.current / r.target) * 100 : 0} /></div> }]} summary={(rows) => <Stat label="Total ahorrado" value={eur(sumBy(rows, 'current'))} />} addLabel="Nueva bolsa" /> },
        { id: 'inv', label: 'Inversiones', node: <RecordList storeKey="fin:inv" titleField="name" fields={[{ key: 'name', label: 'Activo' }, { key: 'kind', label: 'Tipo', type: 'select', options: ['Fondo indexado', 'ETF', 'Acciones', 'Cripto', 'Negocio', 'Otro'] }, { key: 'invested', label: 'Aportado', type: 'money' }, { key: 'current', label: 'Valor actual', type: 'money' }, { key: 'date', label: 'Actualizado', type: 'date', def: 'today' }]} columns={['name', 'kind', 'invested', 'current', 'date']} filters={['kind']} extraCols={[{ label: 'Rent.', render: (r) => { const p = r.invested ? ((r.current - r.invested) / r.invested) * 100 : 0; return <span style={{ color: p >= 0 ? 'var(--olive)' : 'var(--danger)' }}>{p >= 0 ? '+' : ''}{p.toFixed(1)}%</span>; } }]} summary={(rows) => <div className="grid g3"><Stat label="Aportado" value={eur(sumBy(rows, 'invested'))} /><Stat label="Valor actual" value={eur(sumBy(rows, 'current'))} /><Stat label="Plusvalía" value={eur(sumBy(rows, 'current') - sumBy(rows, 'invested'))} tone={sumBy(rows, 'current') >= sumBy(rows, 'invested') ? 'pos' : 'neg'} /></div>} addLabel="Nueva inversión" /> },
        { id: 'nw', label: 'Patrimonio neto', node: <NetWorth /> },
        { id: 'debt', label: 'Deudas', node: <RecordList storeKey="fin:debts" titleField="name" fields={[{ key: 'name', label: 'Deuda' }, { key: 'balance', label: 'Saldo pendiente', type: 'money' }, { key: 'rate', label: 'Interés (%)', type: 'number' }, { key: 'payment', label: 'Cuota/mes', type: 'money' }, { key: 'end', label: 'Fin previsto', type: 'date' }]} columns={['name', 'balance', 'rate', 'payment', 'end']} summary={(rows) => <div className="grid g2"><Stat label="Deuda total" value={eur(sumBy(rows, 'balance'))} /><Stat label="Cuotas mensuales" value={eur(sumBy(rows, 'payment'))} /></div>} addLabel="Nueva deuda" /> },
        { id: 'goals', label: 'Objetivos', node: <RecordList storeKey="fin:goals" titleField="goal" groupBy="status" fields={[{ key: 'goal', label: 'Objetivo financiero' }, { key: 'amount', label: 'Importe', type: 'money' }, { key: 'deadline', label: 'Fecha', type: 'date' }, { key: 'status', label: 'Estado', type: 'select', options: ['Pendiente', 'En marcha', 'Logrado'], def: 'Pendiente' }, { key: 'notes', label: 'Notas', type: 'long' }]} columns={['goal', 'amount', 'deadline', 'status']} addLabel="Nuevo objetivo" /> },
        { id: 'fi', label: 'Independencia financiera', node: <FI /> },
      ]} />
    </>
  );
}
