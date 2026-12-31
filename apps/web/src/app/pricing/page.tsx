'use client';

import { useEffect, useState } from 'react';
import type { PaymentProviderType } from '@loopfi/shared-types';

export default function PricingPage() {
  const [monthly, setMonthly] = useState(19.99);
  const [annual, setAnnual] = useState(199.9);
  const [provider, setProvider] = useState<PaymentProviderType>('PAYVELA');
  const [billing, setBilling] = useState<'MONTHLY' | 'ANNUAL'>('MONTHLY');
  const [result, setResult] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        setMonthly(d.premiumMonthlyPriceUsd);
        setAnnual(d.premiumAnnualPriceUsd);
        setProvider(d.primaryPaymentProvider);
      })
      .catch(() => {});
  }, []);

  async function checkout() {
    const res = await fetch('/api/payments/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'demo-investor',
        email: 'investor@loopfi.vc',
        fullName: 'Demo Accredited Investor',
        billingCycle: billing
      })
    });
    const data = await res.json();
    if (res.ok) {
      setResult(
        `Checkout created via ${data.provider}: $${data.amountUsd.toFixed(2)} (${data.billingCycle}) — ID: ${data.subscription.externalId}`
      );
    }
  }

  return (
    <main className="max-w-4xl mx-auto px-6 py-12 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-loopfi-border pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            LoopFI Subscriptions • Active Processor: {provider}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Plans & Pricing</h1>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setBilling('MONTHLY')}
            className={`px-3.5 py-1.5 rounded-full font-semibold ${billing === 'MONTHLY' ? 'bg-loopfi-blue text-white' : 'bg-white border border-loopfi-border text-slate-600'}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling('ANNUAL')}
            className={`px-3.5 py-1.5 rounded-full font-semibold ${billing === 'ANNUAL' ? 'bg-loopfi-blue text-white' : 'bg-white border border-loopfi-border text-slate-600'}`}
          >
            Annual (2 months free)
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Basic</h2>
          <p className="text-3xl font-bold text-slate-900">$0 <span className="text-sm font-normal text-slate-500">/ month</span></p>
          <ul className="text-sm text-slate-600 space-y-2">
            <li>✓ Live pitch events & group Q&A</li>
            <li>✓ View pitch deck & financial deck</li>
            <li>✓ Group chat with founders</li>
          </ul>
        </section>

        <section className="rounded-2xl border-2 border-loopfi-blue bg-white p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-loopfi-navy">Premium</h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-loopfi-blue text-white font-semibold">Configurable</span>
          </div>
          <p className="text-3xl font-bold text-loopfi-blue">
            ${(billing === 'ANNUAL' ? annual : monthly).toFixed(2)}{' '}
            <span className="text-sm font-normal text-slate-500">
              / {billing === 'ANNUAL' ? 'year' : 'month'}
            </span>
          </p>
          <ul className="text-sm text-slate-700 space-y-2">
            <li>✓ Everything in Basic</li>
            <li>✓ Download pitch decks & pitch videos</li>
            <li>✓ Due diligence reports & risk scores</li>
            <li>✓ 1:1 founder interaction & exit support</li>
            <li>✓ Loyalty credits via accredited referrals</li>
          </ul>
          <button
            onClick={checkout}
            className="w-full py-2.5 rounded-full bg-loopfi-blue text-white text-sm font-semibold hover:bg-loopfi-deep"
          >
            Upgrade via {provider} →
          </button>
          {result && <p className="text-xs text-emerald-700 font-medium">{result}</p>}
        </section>
      </div>
    </main>
  );
}
