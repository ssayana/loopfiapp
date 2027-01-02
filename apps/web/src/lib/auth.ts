import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { isAdminOrSuperUser, type UserRole } from '@loopfi/shared-types';

export const SESSION_COOKIE_NAME = 'loopfi_session';

export interface SessionPayload {
  userId: string;
  email?: string;
  firstName: string;
  lastName: string;
  roles: UserRole[];
  founderProfileLinked?: boolean;
  exp: number;
}

function getSecret(): string {
  return process.env.SESSION_SECRET ?? 'loopfi-dev-session-secret-change-in-prod';
}

export function signSession(payload: Omit<SessionPayload, 'exp'>, ttlHours = 24): string {
  const full: SessionPayload = {
    ...payload,
    exp: Date.now() + ttlHours * 60 * 60 * 1000
  };
  const encoded = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token?: string | null): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  const expected = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE_NAME)?.value);
}

export async function requireAdminSession(): Promise<SessionPayload | null> {
  const session = await getCurrentSession();
  if (!session || !isAdminOrSuperUser(session.roles)) return null;
  return session;
}
