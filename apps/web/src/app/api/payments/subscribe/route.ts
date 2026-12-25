import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getPaymentGateway } from '@loopfi/payments';
import { computeAnnualPremiumPrice } from '@loopfi/shared-types';
import { store } from '@/lib/store';

const SubscribeSchema = z.object({
  userId: z.string().min(1),
  email: z.string().email(),
  fullName: z.string().min(1),
  billingCycle: z.enum(['MONTHLY', 'ANNUAL'])
});

/**
 * Phase 4 Subscription Checkout API.
 * Uses Admin-selected PaymentGateway (PayVela primary, Stripe fallback)
 * and live pricing from PLATFORM_SETTINGS ($19.99/mo or $199.90/yr default).
 */
export async function POST(req: Request) {
  const body = await req.json();
  const parsed = SubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const provider = store.settings.primaryPaymentProvider;
  const gateway = getPaymentGateway(provider);
  const amountUsd =
    parsed.data.billingCycle === 'ANNUAL'
      ? computeAnnualPremiumPrice(
          store.settings.premiumMonthlyPriceUsd,
          store.settings.annualFreeMonths
        )
      : store.settings.premiumMonthlyPriceUsd;

  const customer = await gateway.createCustomer({
    userId: parsed.data.userId,
    email: parsed.data.email,
    fullName: parsed.data.fullName
  });

  const subscription = await gateway.createSubscription({
    customerId: customer.externalCustomerId,
    plan: parsed.data.billingCycle === 'ANNUAL' ? 'PREMIUM_ANNUAL' : 'PREMIUM_MONTHLY',
    amountUsd
  });

  return NextResponse.json({
    provider,
    billingCycle: parsed.data.billingCycle,
    amountUsd,
    annualFreeMonths: store.settings.annualFreeMonths,
    customer,
    subscription
  });
}
