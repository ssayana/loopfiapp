'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { PortfolioInvestment } from '@loopfi/shared-types';

interface PortfolioPayload {
  summary: {
    investingSince: number;
    totalInvestments: number;
    activeCount: number;
    exitCount: number;
    closedCount: number;
    totalInvestedUsd: number;
  };
  loyalty: {
    tier: string;
    referralsCompleted: number;
    nextTierTarget: number;
    rewardLabel: string;
  };
  investments: PortfolioInvestment[];
}

export default function PortfolioPage() {
  const [data, setData] = useState<PortfolioPayload | null>(null);

  useEffect(() => {
    fetch('/api/portfolio')
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  if (!data) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-12 text-sm text-slate-500">
        Loading investor portfolio...
      </main>
    );
  }

  const loyaltyPct = Math.min(
    100,
    Math.round((data.loyalty.referralsCompleted / data.loyalty.nextTierTarget) * 100)
  );

  return (
    <main className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-loopfi-border pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            Investing Since {data.summary.investingSince}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Investor Portfolio</h1>
        </div>
        <Link href="/deals" className="text-xs font-semibold text-loopfi-blue hover:underline">
          Browse Live Deals →
        </Link>
      </header>

      <section className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center text-xs">
        <div className="p-4 rounded-2xl border border-loopfi-border bg-white shadow-sm">
          <div className="text-2xl font-bold text-slate-900">{data.summary.totalInvestments}</div>
          <div className="text-slate-500">Total</div>
        </div>
        <div className="p-4 rounded-2xl border border-loopfi-border bg-white shadow-sm">
          <div className="text-2xl font-bold text-emerald-600">{data.summary.activeCount}</div>
          <div className="text-slate-500">Active</div>
        </div>
        <div className="p-4 rounded-2xl border border-loopfi-border bg-white shadow-sm">
          <div className="text-2xl font-bold text-loopfi-blue">{data.summary.exitCount}</div>
          <div className="text-slate-500">Exit</div>
        </div>
        <div className="p-4 rounded-2xl border border-loopfi-border bg-white shadow-sm">
          <div className="text-2xl font-bold text-slate-700">{data.summary.closedCount}</div>
          <div className="text-slate-500">Closed</div>
        </div>
        <div className="p-4 rounded-2xl border border-loopfi-border bg-white shadow-sm col-span-2 sm:col-span-1">
          <div className="text-xl font-bold text-loopfi-navy">${data.summary.totalInvestedUsd.toLocaleString()}</div>
          <div className="text-slate-500">Invested</div>
        </div>
      </section>

      <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Portfolio Investments (Strictly Scoped Updates)</h2>
        <div className="space-y-3">
          {data.investments.map((inv) => (
            <div
              key={inv.id}
              className="p-4 rounded-xl border border-loopfi-border bg-loopfi-ice flex flex-wrap items-center justify-between gap-3 text-sm"
            >
              <div>
                <div className="font-bold text-slate-900">
                  {inv.startupName} <span className="text-xs font-normal text-slate-500">({inv.year})</span>
                </div>
                <div className="text-xs text-slate-600">
                  {inv.fundingStage} • ${inv.amountInvestedUsd.toLocaleString()} • {inv.equityOwnedPct}% equity
                  {inv.currentRound ? ` • Current: ${inv.currentRound}` : ''}
                </div>
              </div>
              <div className="text-right text-xs space-y-1">
                <div className="font-semibold text-emerald-700">
                  IRR {inv.irrPct}% • {inv.multipleX}x ({inv.status})
                </div>
                <div className="text-loopfi-blue font-medium">{inv.latestReportLabel}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-2 text-xs">
        <div className="flex justify-between font-bold text-slate-900">
          <span>Referral & Loyalty Program — {data.loyalty.tier}</span>
          <span className="text-loopfi-blue">
            {data.loyalty.referralsCompleted} / {data.loyalty.nextTierTarget}
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-loopfi-ice overflow-hidden">
          <div className="h-full bg-loopfi-blue" style={{ width: `${loyaltyPct}%` }} />
        </div>
        <p className="text-slate-600">
          {data.loyalty.rewardLabel}. Please refer only <strong>Accredited Investors</strong>.
        </p>
      </section>
    </main>
  );
}
