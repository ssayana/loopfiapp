import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { RegisterSchema, evaluatePasswordStrength } from '@loopfi/sdui-schema';
import { hashPassword, generateUniqueReferralCode, store } from '@/lib/store';
import { SESSION_COOKIE_NAME, signSession } from '@/lib/auth';

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const strength = evaluatePasswordStrength(parsed.data.password);
  if (strength.level === 'LOW') {
    return NextResponse.json(
      { error: 'Password must include uppercase letters, numbers, and special characters.', strength },
      { status: 400 }
    );
  }

  const usernameLower = parsed.data.username.toLowerCase();
  const emailLower = parsed.data.email?.toLowerCase();

  const conflict = store.users.find(
    (u) =>
      u.username.toLowerCase() === usernameLower ||
      (emailLower && u.email?.toLowerCase() === emailLower)
  );
  if (conflict) {
    return NextResponse.json({ error: 'Username or email is already registered.' }, { status: 409 });
  }

  const user = {
    id: crypto.randomUUID(),
    username: parsed.data.username,
    email: emailLower,
    phone: parsed.data.phone,
    passwordHash: hashPassword(parsed.data.password), // scrypt salted hash (Argon2id-ready)
    emailVerified: false,
    phoneVerified: false,
    firstName: parsed.data.firstName,
    lastName: parsed.data.lastName,
    roles: [parsed.data.role],
    isAccredited: false,
    subscriptionTier: 'BASIC' as const,
    profileVisibility: 'FULL' as const,
    biometricsEnabled: false,
    bioCompleted: false,
    referralCode: generateUniqueReferralCode(parsed.data.username),
    referredByCode: parsed.data.referredByCode?.trim().toUpperCase() || undefined,
    createdAt: new Date().toISOString()
  };

  store.users.push(user);

  const token = signSession({
    userId: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    roles: user.roles,
    founderProfileLinked: user.roles.includes('FOUNDER')
  });

  // Verification link/OTP dispatched via Zoho Workplace SMTP (packages/email) in production
  const { passwordHash: _redacted, ...safeUser } = user;
  const res = NextResponse.json(
    {
      user: safeUser,
      passwordStrength: strength,
      verificationChannel: user.email ? 'EMAIL' : 'SMS',
      enableKyc: false
    },
    { status: 201 }
  );
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24
  });
  return res;
}
