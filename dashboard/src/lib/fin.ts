import { sum, monthOf } from './util';
export type Tx = { id: string; date: string; type: string; category: string; amount: number; note?: string };
export const sumBy = (rows: any[], k: string) => sum(rows.map((r) => r[k]));
export const netWorth = (assets: any[], sav: any[], inv: any[], debts: any[]) => sumBy(assets, 'value') + sumBy(sav, 'current') + sumBy(inv, 'current') - sumBy(debts, 'balance');
export const monthTotals = (tx: Tx[], ym: string) => {
  const m = tx.filter((t) => t.date && monthOf(t.date) === ym);
  const inc = sum(m.filter((t) => t.type === 'Ingreso').map((t) => t.amount));
  const exp = sum(m.filter((t) => t.type === 'Gasto').map((t) => t.amount));
  return { inc, exp, bal: inc - exp, rate: inc > 0 ? ((inc - exp) / inc) * 100 : 0 };
};
export const lastMonths = (n: number) => { const d = new Date(); return Array.from({ length: n }, (_, i) => { const x = new Date(d.getFullYear(), d.getMonth() - (n - 1 - i), 1); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`; }); };
