import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentSession } from '@/lib/auth';
import { store } from '@/lib/store';

const ReferralInviteSchema = z.object({
  referrerUserId: z.string().min(1).optional(),
  referredEmail: z.string().email()
});

const referralLog: Array<{ referrerUserId: string; referredEmail: string; status: string; createdAt: string }> = [
  { referrerUserId: 'demo-investor-1', referredEmail: 'angel1@example.com', status: 'CONVERTED', createdAt: '2026-11-10T12:00:00Z' },
  { referrerUserId: 'demo-investor-1', referredEmail: 'angel2@example.com', status: 'CONVERTED', createdAt: '2026-11-22T12:00:00Z' },
  { referrerUserId: 'demo-investor-1', referredEmail: 'angel3@example.com', status: 'CONVERTED', createdAt: '2026-12-03T12:00:00Z' },
  { referrerUserId: 'demo-investor-1', referredEmail: 'angel4@example.com', status: 'CONVERTED', createdAt: '2026-12-14T12:00:00Z' }
];

function computeTier(converted: number) {
  if (converted >= 20) return { tier: 'Platinum', nextTarget: 20 };
  if (converted >= 10) return { tier: 'Diamond', nextTarget: 20 };
  if (converted >= 5) return { tier: 'Gold', nextTarget: 10 };
  return { tier: 'Starter', nextTarget: 5 };
}

export async function GET() {
  const session = await getCurrentSession();
  const user = session
    ? store.users.find((u) => u.id === session.userId)
    : store.users.find((u) => u.id === 'demo-investor-1');

  const referralCode = user?.referralCode ?? 'LF-INV001';
  const myReferrals = referralLog.filter(
    (r) => !user || r.referrerUserId === user.id || (user.id === 'demo-investor-1' && r.referrerUserId === 'demo')
  );
  const converted = myReferrals.filter((r) => r.status === 'CONVERTED').length;

  return NextResponse.json({
    referralCode,
    inviteUrl: `https://loopfiapp.vercel.app/onboarding?ref=${encodeURIComponent(referralCode)}`,
    reminder: 'Please refer only Accredited Investors.',
    convertedCount: converted,
    ...computeTier(converted),
    referrals: myReferrals
  });
}

export async function POST(req: Request) {
  const session = await getCurrentSession();
  const body = await req.json();
  const parsed = ReferralInviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const referrerUserId = session?.userId ?? parsed.data.referrerUserId ?? 'demo-investor-1';
  const entry = {
    referrerUserId,
    referredEmail: parsed.data.referredEmail.toLowerCase(),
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
