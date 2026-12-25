import { NextResponse } from 'next/server';
import { z } from 'zod';
import { store } from '@/lib/store';

const ToggleCountrySchema = z.object({
  code: z.string().length(2),
  isActive: z.boolean()
});

/**
 * Admin Masters — Countries (sorted alphabetically A→Z with search-as-you-type,
 * resolving 12/02 feedback).
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') ?? '').trim().toLowerCase();

  const countries = [...store.countries]
    .filter((c) => (!q ? true : c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)))
    .sort((a, b) => a.name.localeCompare(b.name));

  return NextResponse.json({
    breadcrumb: 'Masters - Countries',
    countries
  });
}

export async function PATCH(req: Request) {
  // TODO: enforce ADMIN role check via session middleware
  const body = await req.json();
  const parsed = ToggleCountrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const target = store.countries.find((c) => c.code === parsed.data.code.toUpperCase());
  if (!target) {
    return NextResponse.json({ error: 'Country not found.' }, { status: 404 });
  }

  target.isActive = parsed.data.isActive;
  return NextResponse.json({ country: target });
}
