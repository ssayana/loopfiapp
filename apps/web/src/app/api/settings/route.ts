import { NextResponse } from 'next/server';
import { PlatformSettingsUpdateSchema } from '@loopfi/sdui-schema';
import { computeAnnualPremiumPrice } from '@loopfi/shared-types';
import { requireAdminSession } from '@/lib/auth';
import { store } from '@/lib/store';

export async function GET() {
  return NextResponse.json({
    ...store.settings,
    premiumAnnualPriceUsd: computeAnnualPremiumPrice(
      store.settings.premiumMonthlyPriceUsd,
      store.settings.annualFreeMonths
    )
  });
}

export async function PUT(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Super-user access required (ADMIN, FOUNDER, or COMPANY_OWNER).' },
      { status: 403 }
    );
  }
  const body = await req.json();
  const parsed = PlatformSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  store.settings = {
    ...store.settings,
    ...parsed.data,
    enableKyc: false,
    updatedAt: new Date().toISOString()
  };

  return NextResponse.json({
    ...store.settings,
    premiumAnnualPriceUsd: computeAnnualPremiumPrice(
      store.settings.premiumMonthlyPriceUsd,
      store.settings.annualFreeMonths
    )
  });
}
