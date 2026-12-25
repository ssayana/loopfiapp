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
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <p className="text-xs text-zinc-400">LoopFI Subscriptions • Active Processor: {provider}</p>
          <h1 className="text-2xl font-semibold">Plans & Pricing</h1>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setBilling('MONTHLY')}
            className={`px-3 py-1.5 rounded-lg border ${billing === 'MONTHLY' ? 'bg-white text-black border-white font-semibold' : 'border-zinc-700'}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling('ANNUAL')}
            className={`px-3 py-1.5 rounded-lg border ${billing === 'ANNUAL' ? 'bg-white text-black border-white font-semibold' : 'border-zinc-700'}`}
          >
            Annual (2 months free)
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
          <h2 className="text-lg font-semibold">Basic</h2>
          <p className="text-3xl font-bold">$0 <span className="text-sm font-normal text-zinc-400">/ month</span></p>
          <ul className="text-sm text-zinc-300 space-y-2">
            <li>✓ Live pitch events & group Q&A</li>
            <li>✓ View pitch deck & financial deck</li>
            <li>✓ Group chat with founders</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-white bg-zinc-950 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Premium</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-white text-black font-semibold">Configurable</span>
          </div>
          <p className="text-3xl font-bold">
            ${(billing === 'ANNUAL' ? annual : monthly).toFixed(2)}{' '}
            <span className="text-sm font-normal text-zinc-400">
              / {billing === 'ANNUAL' ? 'year' : 'month'}
            </span>
          </p>
          <ul className="text-sm text-zinc-300 space-y-2">
            <li>✓ Everything in Basic</li>
            <li>✓ Download pitch decks & pitch videos</li>
            <li>✓ Due diligence reports & risk scores</li>
            <li>✓ 1:1 founder interaction & exit support</li>
            <li>✓ Loyalty credits via accredited referrals</li>
          </ul>
          <button
            onClick={checkout}
            className="w-full py-2.5 rounded-xl bg-white text-black text-sm font-semibold hover:bg-zinc-200"
          >
            Upgrade via {provider} →
          </button>
          {result && <p className="text-xs text-emerald-400">{result}</p>}
        </section>
      </div>
    </main>
  );
}
