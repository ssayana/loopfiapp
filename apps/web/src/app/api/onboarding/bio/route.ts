import { NextResponse } from 'next/server';
import { InvestorBioSchema } from '@loopfi/sdui-schema';
import { store } from '@/lib/store';

/**
 * Saves Investor Bio with business-email enforcement, multi-profession tags,
 * editable DOB (YYYY-MM-DD), required City/State, visibility consent, and biometrics flag.
 * KYC is intentionally bypassed (enableKyc = false).
 */
export async function POST(req: Request) {
  const body = await req.json();
  const parsed = InvestorBioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const user = store.users.find((u) => u.id === parsed.data.userId);
  if (user) {
    user.bioCompleted = true;
    user.profileVisibility = parsed.data.profileVisibility;
    user.biometricsEnabled = parsed.data.biometricsEnabled;
    user.bio = parsed.data;
  }

  return NextResponse.json({
    saved: true,
    userId: parsed.data.userId,
    profileVisibility: parsed.data.profileVisibility,
    biometricsEnabled: parsed.data.biometricsEnabled,
    nextStep: 'deals'
  });
}
