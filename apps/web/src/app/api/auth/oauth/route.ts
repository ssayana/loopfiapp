import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { OAuthSchema } from '@loopfi/sdui-schema';
import { store } from '@/lib/store';

/**
 * Phase 1 Google & LinkedIn OAuth endpoint.
 * Production exchanges the provider authorization code before creating/matching the user.
 */
export async function POST(req: Request) {
  const body = await req.json();
  const parsed = OAuthSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const emailLower = parsed.data.email.toLowerCase();
  let user = store.users.find((u) => u.email?.toLowerCase() === emailLower);

  if (!user) {
    const baseUsername = emailLower.split('@')[0].replace(/[^a-z0-9._-]/g, '');
    user = {
      id: crypto.randomUUID(),
      username: `${baseUsername}_${Math.floor(Math.random() * 900 + 100)}`,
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
      createdAt: new Date().toISOString()
    };
    store.users.push(user);
  }

  const { passwordHash: _redacted, ...safeUser } = user;
  return NextResponse.json({
    user: safeUser,
    provider: parsed.data.provider,
    nextStep: user.bioCompleted ? 'deals' : user.roles.includes('INVESTOR') && !user.isAccredited ? 'accredited_gate' : 'bio'
  });
}
