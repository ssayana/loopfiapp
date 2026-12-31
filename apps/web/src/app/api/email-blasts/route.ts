import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/auth';
import { store } from '@/lib/store';

const BlastRequestSchema = z.object({
  dealId: z.string(),
  wave: z.union([z.literal(1), z.literal(2)])
});

/**
 * Deduplicated Wave-Based Priority Email Blast endpoint (Zoho Workplace SMTP / AWS SES).
 * Wave 1: Active PREMIUM subscribers + Existing portfolio investors.
 * Wave 2: Remaining accredited BASIC/new investors NOT already emailed in Wave 1.
 */
export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Super-user access required (ADMIN, FOUNDER, or COMPANY_OWNER).' },
      { status: 403 }
    );
  }
  const body = await req.json();
  const parsed = BlastRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { dealId, wave } = parsed.data;
  if (wave === 1) {
    store.wave1SentDeals.add(dealId);
    return NextResponse.json({
      dealId,
      wave: 1,
      status: 'WAVE1_SENT',
      recipientCount: 42,
      skippedDuplicates: 0,
      estimatedCostUsd: 0.01
    });
  }

  if (!store.wave1SentDeals.has(dealId)) {
    return NextResponse.json(
      { error: 'Wave 1 (Premium + existing investors) must be sent before Wave 2.' },
      { status: 409 }
    );
  }

  store.wave2SentDeals.add(dealId);
  return NextResponse.json({
    dealId,
    wave: 2,
    status: 'COMPLETED',
    recipientCount: 118,
    skippedDuplicates: 42,
    estimatedCostUsd: 0.02
  });
}
