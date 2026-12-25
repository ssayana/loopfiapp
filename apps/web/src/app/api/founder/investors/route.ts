import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

/**
 * Founder Investor Discovery endpoint.
 * Privacy rule: Full address, email, and phone number are NEVER returned.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') ?? '').trim().toLowerCase();

  const investors = store.discoverableInvestors.filter((inv) => {
    if (!q) return true;
    const haystack = [inv.displayName, inv.city, inv.profession, ...inv.focusAreas]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  return NextResponse.json({
    maskedFields: ['fullAddress', 'email', 'phone'],
    investors
  });
}
