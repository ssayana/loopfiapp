import { NextResponse } from 'next/server';
import { z } from 'zod';

const WebhookSchema = z.object({
  provider: z.enum(['PAYVELA', 'STRIPE']),
  eventType: z.string().min(1),
  externalId: z.string().min(1)
});

/**
 * Normalized webhook receiver for PayVela & Stripe payment events.
 * TODO: verify HMAC signature header (PayVela token / Stripe-Signature) before prod.
 */
export async function POST(req: Request) {
  const body = await req.json();
  const parsed = WebhookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  return NextResponse.json({
    received: true,
    provider: parsed.data.provider,
    eventType: parsed.data.eventType,
    externalId: parsed.data.externalId
  });
}
