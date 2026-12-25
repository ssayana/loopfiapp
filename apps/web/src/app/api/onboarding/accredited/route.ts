import { NextResponse } from 'next/server';
import { AccreditedAttestationSchema } from '@loopfi/sdui-schema';
import { store } from '@/lib/store';

/**
 * Self-attestation Accredited Investor Gate.
 * Non-accredited users are blocked with an empathetic SEC-guidelines message.
 */
export async function POST(req: Request) {
  const body = await req.json();
  const parsed = AccreditedAttestationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  if (!parsed.data.isAccredited) {
    return NextResponse.json(
      {
        allowed: false,
        blockedReason: 'NON_ACCREDITED',
        message:
          'Sorry, according to SEC guidelines, investing in startups is risky and only accredited investors are allowed to invest in startups.'
      },
      { status: 403 }
    );
  }

  if (!parsed.data.secCriteriaReviewed || !parsed.data.termsAccepted) {
    return NextResponse.json(
      { error: 'Please review SEC Accredited Investor criteria and accept Terms before continuing.' },
      { status: 400 }
    );
  }

  const user = store.users.find((u) => u.id === parsed.data.userId);
  if (user) {
    user.isAccredited = true;
    user.accreditedAttestedAt = new Date().toISOString();
    user.termsAcceptedAt = new Date().toISOString();
  }

  return NextResponse.json({
    allowed: true,
    isAccredited: true,
    enableKyc: false,
    nextStep: 'bio'
  });
}
