import { NextResponse } from 'next/server';
import { LoginSchema } from '@loopfi/sdui-schema';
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

  const { passwordHash: _redacted, ...safeUser } = user;
  const landingRoute = user.roles.includes('ADMIN')
    ? '/admin'
    : user.roles.includes('FOUNDER')
      ? '/founder'
      : '/deals';

  return NextResponse.json({ user: safeUser, landingRoute });
}
