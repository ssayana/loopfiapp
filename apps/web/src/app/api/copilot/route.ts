import { NextResponse } from 'next/server';
import { z } from 'zod';
import { computeAnnualPremiumPrice, type SubscriptionTier } from '@loopfi/shared-types';
import type { CopilotCard } from '@loopfi/sdui-schema';
import { store } from '@/lib/store';

const CopilotRequestSchema = z.object({
  intent: z.enum(['compare_deals', 'draft_founder_update']),
  tier: z.enum(['BASIC', 'PREMIUM']).default('BASIC')
});

/**
 * Phase 1 Agentic UI endpoint.
 * Returns typed SDUI card payloads enforced by the user's subscription tier.
 */
export async function POST(req: Request) {
  const body = await req.json();
  const parsed = CopilotRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const tier: SubscriptionTier = parsed.data.tier;

  if (parsed.data.intent === 'draft_founder_update') {
    const card: CopilotCard = {
      kind: 'founder_update_draft',
      title: 'Drafted Q3 Investor Update',
      subject: 'AuraHealth AI — 75% Seed Round Update',
      body: 'Hi investors — we reached 75% of our $500k Seed round with 14 committed angels. Pilot clinic retention remains at 94%.',
      audienceLabel: 'Committed & existing investors only'
    };
    return NextResponse.json({ card });
  }

  const card: CopilotCard = {
    kind: 'deal_comparison',
    title: 'Live Deal Comparison',
    tierEnforced: tier,
    rows: store.deals.map((d, idx) => ({
      dealId: d.id,
      startupName: d.startupName,
      sector: d.sector,
      askUsd: d.askUsd,
      fundedPct: Math.round((d.committedUsd / d.askUsd) * 100),
      ddScore: tier === 'PREMIUM' ? ['A-', 'B+', 'B'][idx] ?? 'B' : null
    }))
  };

  const upsell: CopilotCard | null =
    tier === 'BASIC'
      ? {
          kind: 'tier_upsell',
          title: 'Unlock Due Diligence Scores',
          message: 'Upgrade to LoopFI Premium for DD scores, deck downloads, and 1:1 founder access.',
          monthlyPriceUsd: store.settings.premiumMonthlyPriceUsd,
          annualPriceUsd: computeAnnualPremiumPrice(
            store.settings.premiumMonthlyPriceUsd,
            store.settings.annualFreeMonths
          )
        }
      : null;

  return NextResponse.json({ card, upsell });
}
