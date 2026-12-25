import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sector = searchParams.get('sector');
  const deals = sector && sector !== 'All'
    ? store.deals.filter((d) => d.sector === sector)
    : store.deals;

  return NextResponse.json({
    deals: deals.map((d) => ({
      ...d,
      leadCarryPct: store.settings.defaultLeadCarryPct,
      exitCarryPct: store.settings.defaultExitCarryPct
    }))
  });
}
