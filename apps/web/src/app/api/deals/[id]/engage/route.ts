import { NextResponse } from 'next/server';
import { z } from 'zod';
import { store } from '@/lib/store';

const EngageSchema = z.object({
  status: z.enum(['INTERESTED', 'COMMITTED', 'WITHDRAWN']),
  committedAmountUsd: z.number().positive().optional()
});

/**
 * Unified deal engagement endpoint (11/26 DB feedback fix #11:
 * combines Interested & Committed into a single status-based record).
 */
export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const deal = store.deals.find((d) => d.id === id);
  if (!deal) {
    return NextResponse.json({ error: 'Deal not found.' }, { status: 404 });
  }

  const body = await req.json();
  const parsed = EngageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const prev = deal.userEngagement;
  const next = parsed.data.status;

  if (prev === 'INTERESTED') deal.interestedCount = Math.max(0, deal.interestedCount - 1);
  if (prev === 'COMMITTED') deal.committedCount = Math.max(0, deal.committedCount - 1);

  if (next === 'INTERESTED') deal.interestedCount += 1;
  if (next === 'COMMITTED') {
    deal.committedCount += 1;
    if (parsed.data.committedAmountUsd) {
      deal.committedUsd += parsed.data.committedAmountUsd;
    }
  }

  deal.userEngagement = next === 'WITHDRAWN' ? null : next;

  return NextResponse.json({
    dealId: deal.id,
    status: deal.userEngagement,
    committedCount: deal.committedCount,
    interestedCount: deal.interestedCount,
    committedUsd: deal.committedUsd
  });
}
