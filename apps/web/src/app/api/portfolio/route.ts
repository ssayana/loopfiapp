import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

/**
 * Investor Portfolio Dashboard endpoint.
 * Updates and reports are strictly scoped to startups the investor invested in.
 */
export async function GET() {
  const investments = store.portfolio;
  const totalInvestedUsd = investments.reduce((acc, i) => acc + i.amountInvestedUsd, 0);
  const activeCount = investments.filter((i) => i.status === 'ACTIVE').length;
  const exitCount = investments.filter((i) => i.status === 'EXIT').length;
  const closedCount = investments.filter((i) => i.status === 'SHUTDOWN').length;

  return NextResponse.json({
    summary: {
      investingSince: 2017,
      totalInvestments: investments.length,
      activeCount,
      exitCount,
      closedCount,
      totalInvestedUsd
    },
    loyalty: {
      tier: 'Gold',
      referralsCompleted: 4,
      nextTierTarget: 5,
      rewardLabel: '1 more accredited referral unlocks 5 free months (Gold)'
    },
    investments
  });
}
