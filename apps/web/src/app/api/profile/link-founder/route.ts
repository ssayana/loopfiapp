import { NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, getCurrentSession, signSession } from '@/lib/auth';
import { store } from '@/lib/store';

/**
 * Links a Founder profile to the currently signed-in Investor account,
 * unlocking the Founder and Pricing sections for that user.
 */
export async function POST() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
  }

  const user = store.users.find((u) => u.id === session.userId);
  const nextRoles = Array.from(new Set([...session.roles, 'FOUNDER' as const]));

  if (user) {
    user.founderProfileLinked = true;
    user.roles = nextRoles;
  }

  const newToken = signSession({
    userId: session.userId,
    email: session.email,
    firstName: session.firstName,
    lastName: session.lastName,
    roles: nextRoles,
    founderProfileLinked: true
  });

  const res = NextResponse.json({
    linked: true,
    roles: nextRoles,
    canAccessFounderSection: true
  });
  res.cookies.set(SESSION_COOKIE_NAME, newToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24
  });
  return res;
}
