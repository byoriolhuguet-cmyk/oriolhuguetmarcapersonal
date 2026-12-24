import { NextRequest, NextResponse } from 'next/server';
import { searchAll } from '@/lib/server/search';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '').slice(0, 100);
  return NextResponse.json({ results: q.trim().length < 2 ? [] : await searchAll(q) });
}
