import { NextResponse } from 'next/server';
import { z } from 'zod';

const ReferralInviteSchema = z.object({
  referrerUserId: z.string().min(1),
  referredEmail: z.string().email()
});

const referralLog: Array<{ referrerUserId: string; referredEmail: string; status: string; createdAt: string }> = [
  { referrerUserId: 'demo', referredEmail: 'angel1@example.com', status: 'CONVERTED', createdAt: '2026-11-10T12:00:00Z' },
  { referrerUserId: 'demo', referredEmail: 'angel2@example.com', status: 'CONVERTED', createdAt: '2026-11-22T12:00:00Z' },
  { referrerUserId: 'demo', referredEmail: 'angel3@example.com', status: 'CONVERTED', createdAt: '2026-12-03T12:00:00Z' },
  { referrerUserId: 'demo', referredEmail: 'angel4@example.com', status: 'CONVERTED', createdAt: '2026-12-14T12:00:00Z' }
];

function computeTier(converted: number) {
  if (converted >= 20) return { tier: 'Platinum', nextTarget: 20 };
  if (converted >= 10) return { tier: 'Diamond', nextTarget: 20 };
  if (converted >= 5) return { tier: 'Gold', nextTarget: 10 };
  return { tier: 'Starter', nextTarget: 5 };
}

export async function GET() {
  const converted = referralLog.filter((r) => r.status === 'CONVERTED').length;
  return NextResponse.json({
    reminder: 'Please refer only Accredited Investors.',
    convertedCount: converted,
    ...computeTier(converted),
    referrals: referralLog
  });
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = ReferralInviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const entry = {
    ...parsed.data,
    status: 'INVITED',
    createdAt: new Date().toISOString()
  };
  referralLog.push(entry);

  return NextResponse.json(
    {
      reminder: 'Please refer only Accredited Investors.',
      referral: entry
    },
    { status: 201 }
  );
}
