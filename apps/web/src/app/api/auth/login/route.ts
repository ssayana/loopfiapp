import { NextResponse } from 'next/server';
import { LoginSchema } from '@loopfi/sdui-schema';
import { canAccessFounderAndPricing, isAdminOrSuperUser } from '@loopfi/shared-types';
import { SESSION_COOKIE_NAME, signSession } from '@/lib/auth';
import { store, verifyPassword } from '@/lib/store';

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const idLower = parsed.data.identifier.toLowerCase();
  const user = store.users.find(
    (u) => u.username.toLowerCase() === idLower || u.email?.toLowerCase() === idLower
  );

  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
  }

  const isAdminEligible = isAdminOrSuperUser(user.roles);
  const canAccessFounderSection = canAccessFounderAndPricing(
    user.roles,
    Boolean(user.founderProfileLinked)
  );
  const token = signSession({
    userId: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    roles: user.roles,
    founderProfileLinked: Boolean(user.founderProfileLinked)
  });

  const { passwordHash: _redacted, ...safeUser } = user;
  const landingRoute = isAdminEligible
    ? '/admin'
    : user.roles.includes('FOUNDER')
      ? '/founder'
      : '/investor';

  const res = NextResponse.json({
    user: safeUser,
    isAdminEligible,
    canAccessFounderSection,
    landingRoute
  });
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24
  });
  return res;
}
