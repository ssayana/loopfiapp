import { NextResponse } from 'next/server';
import { POSTAL_DIRECTORY } from '@/lib/store';

/**
 * Zip / Pin Code auto-lookup (resolves 12/02 Web & Android feedback).
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = (searchParams.get('code') ?? '').trim();

  if (!code) {
    return NextResponse.json({ error: 'Query param "code" is required.' }, { status: 400 });
  }

  const match = POSTAL_DIRECTORY[code];
  if (!match) {
    return NextResponse.json({ found: false, code }, { status: 404 });
  }

  return NextResponse.json({ found: true, code, ...match });
}
