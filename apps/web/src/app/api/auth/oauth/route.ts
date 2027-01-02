import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { OAuthSchema } from '@loopfi/sdui-schema';
import { generateUniqueReferralCode, store } from '@/lib/store';
import { SESSION_COOKIE_NAME, signSession } from '@/lib/auth';

/**
 * Phase 1 Google & LinkedIn OAuth connect/register endpoint.
 * Connects existing Google/LinkedIn credentials, enforces unique username,
 * assigns a unique referral code, and issues a signed HttpOnly session cookie.
 */
export async function POST(req: Request) {
  const body = await req.json();
  const parsed = OAuthSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const emailLower = parsed.data.email.toLowerCase();
  let user = store.users.find((u) => u.email?.toLowerCase() === emailLower);

  const requestedUsername = parsed.data.username?.trim();
  if (requestedUsername) {
    const conflict = store.users.find(
      (u) =>
        u.id !== user?.id &&
        u.username.toLowerCase() === requestedUsername.toLowerCase()
    );
    if (conflict) {
      return NextResponse.json(
        { error: 'That username is already taken. Please choose a unique username.' },
        { status: 409 }
      );
    }
  }

  if (user) {
    // Link/update OAuth provider credentials on existing account
    user.oauthProvider = parsed.data.provider;
    user.emailVerified = true;
    if (requestedUsername) user.username = requestedUsername;
    if (!user.roles.includes(parsed.data.role)) {
      user.roles = [...user.roles, parsed.data.role];
    }
  } else {
    const baseUsername = emailLower.split('@')[0].replace(/[^a-z0-9._-]/g, '') || 'loopfi';
    const username =
      requestedUsername || `${baseUsername}_${Math.floor(Math.random() * 900 + 100)}`;
    user = {
      id: crypto.randomUUID(),
      username,
      email: emailLower,
      oauthProvider: parsed.data.provider,
      emailVerified: true,
      phoneVerified: false,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      roles: [parsed.data.role],
      isAccredited: false,
      subscriptionTier: 'BASIC',
      profileVisibility: 'FULL',
      biometricsEnabled: false,
      bioCompleted: false,
      referralCode: generateUniqueReferralCode(username),
      referredByCode: parsed.data.referredByCode?.trim().toUpperCase() || undefined,
      createdAt: new Date().toISOString()
    };
    store.users.push(user);
  }

  const token = signSession({
    userId: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    roles: user.roles,
    founderProfileLinked: user.roles.includes('FOUNDER') || Boolean(user.founderProfileLinked)
  });

  const { passwordHash: _redacted, ...safeUser } = user;
  const res = NextResponse.json({
    user: safeUser,
    provider: parsed.data.provider,
    connected: true,
    nextStep: user.bioCompleted ? 'deals' : 'bio'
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
