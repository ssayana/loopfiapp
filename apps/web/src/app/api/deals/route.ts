import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sector = searchParams.get('sector');
  const status = searchParams.get('status');

  const deals = store.deals
    .filter((d) => (!status || status === 'ALL' ? true : d.status === status))
    .filter((d) => (!sector || sector === 'All' ? true : d.sector === sector))
    .map((d) => ({
      ...d,
      leadCarryPct: store.settings.defaultLeadCarryPct,
      exitCarryPct: store.settings.defaultExitCarryPct
    }));

  return NextResponse.json({ deals });
}
