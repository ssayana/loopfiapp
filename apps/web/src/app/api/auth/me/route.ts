import { NextResponse } from 'next/server';
import { canAccessFounderAndPricing, isAdminOrSuperUser } from '@loopfi/shared-types';
import { getCurrentSession } from '@/lib/auth';
import { store } from '@/lib/store';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      isAdminEligible: false,
      canAccessFounderSection: false,
      user: null
    });
  }

  const stored = store.users.find((u) => u.id === session.userId);

  return NextResponse.json({
    authenticated: true,
    isAdminEligible: isAdminOrSuperUser(session.roles),
    canAccessFounderSection: canAccessFounderAndPricing(
      session.roles,
      Boolean(session.founderProfileLinked)
    ),
    user: {
      id: session.userId,
      email: session.email,
      firstName: session.firstName,
      lastName: session.lastName,
      roles: session.roles,
      subscriptionTier: stored?.subscriptionTier ?? 'BASIC',
      referralCode: stored?.referralCode ?? 'LF-INV001',
      founderProfileLinked: Boolean(session.founderProfileLinked)
    }
  });
}
