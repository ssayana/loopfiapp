import { NextResponse } from 'next/server';
import { z } from 'zod';
import { DocumensoClient } from '@loopfi/esign';
import { store } from '@/lib/store';

const SignSchema = z.object({
  investorName: z.string().min(1),
  investorEmail: z.string().email(),
  amountUsd: z.number().positive()
});

/**
 * Creates a near-zero-cost Documenso SAFE/CCPS signing session for the deal.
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
  const parsed = SignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const client = new DocumensoClient();
  const session = await client.createSafeSigningSession({
    dealId: deal.id,
    investorName: parsed.data.investorName,
    investorEmail: parsed.data.investorEmail,
    documentTitle: `${deal.startupName} ${deal.roundCategory}`,
    amountUsd: parsed.data.amountUsd,
    instrument: deal.instrument
  });

  return NextResponse.json({ session });
}
