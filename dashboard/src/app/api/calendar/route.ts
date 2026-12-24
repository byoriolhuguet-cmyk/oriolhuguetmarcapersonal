import { NextRequest, NextResponse } from 'next/server';
import { eventsBetween } from '@/lib/server/gcal';
import { todayTz, addDaysIso } from '@/lib/server/time';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const D = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: NextRequest) {
  const t = todayTz();
  let from = req.nextUrl.searchParams.get('from') || t; let to = req.nextUrl.searchParams.get('to') || addDaysIso(t, 7);
  if (!D.test(from) || !D.test(to)) return NextResponse.json({ error: 'bad range' }, { status: 400 });
  if (to < from) [from, to] = [to, from];
  if (to > addDaysIso(from, 120)) to = addDaysIso(from, 120);
  return NextResponse.json(await eventsBetween(from, to));
}
