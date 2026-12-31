import { NextResponse } from 'next/server';
import { isAdminOrSuperUser } from '@loopfi/shared-types';
import { getCurrentSession } from '@/lib/auth';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, isAdminEligible: false, user: null });
  }

  return NextResponse.json({
    authenticated: true,
    isAdminEligible: isAdminOrSuperUser(session.roles),
    user: {
      id: session.userId,
      email: session.email,
      firstName: session.firstName,
      lastName: session.lastName,
      roles: session.roles
    }
  });
}
