import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

/**
 * Privacy-gated Investor Roster endpoint.
 * Investors with profileVisibility === 'NAME_ONLY' only expose displayName.
 */
export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(req.url);
  const statusFilter = searchParams.get('status') === 'INTERESTED' ? 'INTERESTED' : 'COMMITTED';

  const entries = (store.rosters[id] ?? []).filter((r) => r.status === statusFilter);
  const sanitized = entries.map((r) =>
    r.visibility === 'NAME_ONLY'
      ? {
          userId: r.userId,
          displayName: r.displayName,
          visibility: 'NAME_ONLY' as const
        }
      : {
          userId: r.userId,
          displayName: r.displayName,
          visibility: 'FULL' as const,
          roleTitle: r.roleTitle,
          focusAreas: r.focusAreas,
          committedAmountUsd: r.committedAmountUsd
        }
  );

  return NextResponse.json({
    dealId: id,
    status: statusFilter,
    count: sanitized.length,
    canSpinOutGroupChat: statusFilter === 'INTERESTED',
    investors: sanitized
  });
}
