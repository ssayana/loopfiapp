import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

const USERNAME_RE = /^[a-zA-Z0-9._-]{3,32}$/;

/**
 * Checks whether a username is valid and unique across all LoopFI accounts.
 * Swap store.users lookup for SELECT id FROM users WHERE LOWER(username) = $1 in Postgres.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = (searchParams.get('username') ?? '').trim();
  const excludeUserId = searchParams.get('excludeUserId') ?? '';

  if (!raw) {
    return NextResponse.json({ username: '', available: false, reason: 'Enter a username.' });
  }

  if (!USERNAME_RE.test(raw)) {
    return NextResponse.json({
      username: raw,
      available: false,
      reason: 'Use 3–32 characters: letters, numbers, dots, underscores, or hyphens.'
    });
  }

  const lower = raw.toLowerCase();
  const taken = store.users.some(
    (u) => u.id !== excludeUserId && u.username.toLowerCase() === lower
  );

  if (!taken) {
    return NextResponse.json({ username: raw, available: true });
  }

  const candidates = [
    `${lower}_vc`,
    `${lower}27`,
    `${lower}_hq`,
    `${lower}${Math.floor(Math.random() * 90 + 10)}`
  ].filter(
    (c) =>
      USERNAME_RE.test(c) &&
      !store.users.some((u) => u.username.toLowerCase() === c.toLowerCase())
  );

  return NextResponse.json({
    username: raw,
    available: false,
    reason: 'That username is already taken.',
    suggestions: candidates.slice(0, 3)
  });
}
