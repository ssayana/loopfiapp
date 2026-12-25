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
      <main className="max-w-4xl mx-auto px-6 py-12 text-sm text-zinc-400">
        Loading investor portfolio...
      </main>
    );
  }

  const loyaltyPct = Math.min(
    100,
    Math.round((data.loyalty.referralsCompleted / data.loyalty.nextTierTarget) * 100)
  );

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <p className="text-xs text-zinc-400">Investing Since {data.summary.investingSince}</p>
          <h1 className="text-2xl font-semibold">Investor Portfolio</h1>
        </div>
        <Link href="/deals" className="text-xs text-sky-400 hover:underline">
          Browse Live Deals →
        </Link>
      </header>

      <section className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center text-xs">
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950">
          <div className="text-2xl font-bold">{data.summary.totalInvestments}</div>
          <div className="text-zinc-400">Total</div>
        </div>
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950">
          <div className="text-2xl font-bold text-emerald-400">{data.summary.activeCount}</div>
          <div className="text-zinc-400">Active</div>
        </div>
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950">
          <div className="text-2xl font-bold text-sky-400">{data.summary.exitCount}</div>
          <div className="text-zinc-400">Exit</div>
        </div>
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950">
          <div className="text-2xl font-bold">{data.summary.closedCount}</div>
          <div className="text-zinc-400">Closed</div>
        </div>
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 col-span-2 sm:col-span-1">
          <div className="text-xl font-bold">${data.summary.totalInvestedUsd.toLocaleString()}</div>
          <div className="text-zinc-400">Invested</div>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3">
        <h2 className="text-sm font-semibold">Portfolio Investments (Strictly Scoped Updates)</h2>
        <div className="space-y-3">
          {data.investments.map((inv) => (
            <div
              key={inv.id}
              className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 flex flex-wrap items-center justify-between gap-3 text-sm"
            >
              <div>
                <div className="font-semibold">
                  {inv.startupName}{' '}
                  <span className="text-xs font-normal text-zinc-400">({inv.year})</span>
                </div>
                <div className="text-xs text-zinc-400">
                  {inv.fundingStage} • ${inv.amountInvestedUsd.toLocaleString()} • {inv.equityOwnedPct}% equity
                  {inv.currentRound ? ` • Current: ${inv.currentRound}` : ''}
                </div>
              </div>
              <div className="text-right text-xs space-y-1">
                <div className="font-semibold text-emerald-400">
                  IRR {inv.irrPct}% • {inv.multipleX}x ({inv.status})
                </div>
                <div className="text-sky-400">{inv.latestReportLabel}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-2 text-xs">
        <div className="flex justify-between font-semibold">
          <span>Referral & Loyalty Program — {data.loyalty.tier}</span>
          <span>
            {data.loyalty.referralsCompleted} / {data.loyalty.nextTierTarget}
          </span>
        </div>
        <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
          <div className="h-full bg-white" style={{ width: `${loyaltyPct}%` }} />
        </div>
        <p className="text-zinc-400">
          {data.loyalty.rewardLabel}. Please refer only <strong>Accredited Investors</strong>.
        </p>
      </section>
    </main>
  );
}
