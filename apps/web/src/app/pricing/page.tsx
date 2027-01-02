'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function PricingPage() {
  const [checked, setChecked] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [monthly, setMonthly] = useState(19.99);
  const [annual, setAnnual] = useState(199.9);
  const [billing, setBilling] = useState<'MONTHLY' | 'ANNUAL'>('MONTHLY');
  const [result, setResult] = useState('');

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setAllowed(Boolean(d.canAccessFounderSection)))
      .catch(() => setAllowed(false))
      .finally(() => setChecked(true));

    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        setMonthly(d.premiumMonthlyPriceUsd);
        setAnnual(d.premiumAnnualPriceUsd);
      })
      .catch(() => {});
  }, []);

  if (!checked) {
    return (
      <main className="max-w-lg mx-auto px-6 py-16 text-center text-sm text-slate-500">
        Checking access...
      </main>
    );
  }

  if (!allowed) {
    return (
      <main className="max-w-lg mx-auto px-6 py-14">
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            Founder Profile Required
          </p>
          <h1 className="text-xl font-bold text-slate-900">Pricing Section Locked</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Investors cannot view the <strong>Founder</strong> or <strong>Pricing</strong> sections
            unless they are also a Founder and have linked their Investor &amp; Founder profiles.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link
              href="/profile/founder"
              className="px-5 py-2.5 rounded-full bg-loopfi-blue text-white text-xs font-semibold hover:bg-loopfi-deep"
            >
              Link &amp; Setup Founder Profile →
            </Link>
            <Link
              href="/investor"
              className="px-5 py-2.5 rounded-full border border-loopfi-border text-xs font-semibold text-slate-700 hover:bg-loopfi-ice"
            >
              Back to Investor Dashboard
            </Link>
          </div>
        </section>
      </main>
    );
  }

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
        `Upgrade checkout started — $${data.amountUsd.toFixed(2)} ${
          billing === 'ANNUAL' ? 'per year' : 'per month'
        }.`
      );
    }
  }

  return (
    <main className="max-w-4xl mx-auto px-6 py-12 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-loopfi-border pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            LoopFI Subscriptions
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Subscription Plans &amp; Pricing</h1>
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
          <p className="text-3xl font-bold text-slate-900">
            $0 <span className="text-sm font-normal text-slate-500">/ month</span>
          </p>
          <ul className="text-sm text-slate-600 space-y-2">
            <li>✓ Live pitch events &amp; group Q&amp;A</li>
            <li>✓ View pitch deck &amp; financial deck</li>
            <li>✓ Group chat with founders</li>
          </ul>
        </section>

        <section className="rounded-2xl border-2 border-loopfi-blue bg-white p-6 shadow-md space-y-4">
          <h2 className="text-lg font-bold text-loopfi-navy">Premium</h2>
          <div className="space-y-1">
            <p className="text-3xl font-bold text-loopfi-blue">
              ${(billing === 'ANNUAL' ? annual : monthly).toFixed(2)}{' '}
              <span className="text-sm font-normal text-slate-500">
                / {billing === 'ANNUAL' ? 'year' : 'month'}
              </span>
            </p>
            {billing === 'ANNUAL' && (
              <p className="text-xs font-medium text-emerald-700">Save 2 months with annual billing</p>
            )}
          </div>
          <ul className="text-sm text-slate-700 space-y-2">
            <li>✓ Everything in Basic</li>
            <li>✓ Priority early access to new deals</li>
            <li>✓ Download pitch decks &amp; pitch videos</li>
            <li>✓ Due diligence reports &amp; risk scores</li>
            <li>✓ 1:1 founder interaction &amp; exit support</li>
            <li>✓ Loyalty credits via accredited referrals</li>
          </ul>
          <button
            onClick={checkout}
            className="w-full py-2.5 rounded-full bg-loopfi-blue text-white text-sm font-semibold hover:bg-loopfi-deep transition"
          >
            Upgrade
          </button>
          {result && <p className="text-xs text-emerald-700 font-medium">{result}</p>}
        </section>
      </div>
    </main>
  );
}
