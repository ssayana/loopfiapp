import { NextResponse } from 'next/server';
import { computeAnnualPremiumPrice } from '@loopfi/shared-types';
import { store } from '@/lib/store';

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(req.url);
  const tier = searchParams.get('tier') === 'PREMIUM' ? 'PREMIUM' : 'BASIC';

  const deal = store.deals.find((d) => d.id === id);
  if (!deal) {
    return NextResponse.json({ error: 'Deal not found.' }, { status: 404 });
  }

  // Enforce tier gating: Basic (Free) views pitch deck; Premium unlocks downloads, videos & DD
  return NextResponse.json({
    deal: {
      ...deal,
      leadCarryPct: store.settings.defaultLeadCarryPct,
      exitCarryPct: store.settings.defaultExitCarryPct,
      pitchVideoUrl: tier === 'PREMIUM' ? deal.pitchVideoUrl : undefined,
      dueDiligenceSummary: tier === 'PREMIUM' ? deal.dueDiligenceSummary : undefined
    },
    tier,
    entitlements: {
      canViewPitchDeck: true,
      canDownloadDeck: tier === 'PREMIUM',
      canWatchPitchVideos: tier === 'PREMIUM',
      canViewDueDiligence: tier === 'PREMIUM'
    },
    pricing: {
      premiumMonthlyUsd: store.settings.premiumMonthlyPriceUsd,
      premiumAnnualUsd: computeAnnualPremiumPrice(
        store.settings.premiumMonthlyPriceUsd,
        store.settings.annualFreeMonths
      )
    }
  });
}
