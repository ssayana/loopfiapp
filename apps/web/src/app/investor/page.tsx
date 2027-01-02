'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { DealDetail, PortfolioInvestment } from '@loopfi/shared-types';
import { DealCarousel } from '@/components/DealCarousel';
import { ReferralCard } from '@/components/ReferralCard';

/**
 * Dedicated Investor Dashboard (Flow 4):
 * - Top section: New Live Deals (auto-rotating 30s banner + sorted newest first)
 * - Bottom section: Investor's Investment Portfolio
 */
export default function InvestorHomePage() {
  const [deals, setDeals] = useState<DealDetail[]>([]);
  const [investments, setInvestments] = useState<PortfolioInvestment[]>([]);
  const [totalInvested, setTotalInvested] = useState(0);

  useEffect(() => {
    fetch('/api/deals?status=LIVE', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setDeals(d.deals ?? []))
      .catch(() => {});

    fetch('/api/portfolio', { cache: 'no-store' })
      .then((r) => r.json())
      .then((p) => {
        setInvestments(p.investments ?? []);
        setTotalInvested(p.summary?.totalInvestedUsd ?? 0);
      })
      .catch(() => {});
  }, []);

  return (
    <main className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-loopfi-border pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            Investor Dashboard
          </p>
          <h1 className="text-2xl font-bold text-slate-900">New Deals &amp; Your Portfolio</h1>
        </div>
        <div className="flex gap-2 text-xs">
          <Link
            href="/profile/investor"
            className="px-4 py-2 rounded-full bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep"
          >
            Setup Investor Profile
          </Link>
          <Link
            href="/deals"
            className="px-4 py-2 rounded-full bg-white border border-loopfi-border text-loopfi-deep font-semibold hover:border-loopfi-blue"
          >
            All Deals
          </Link>
        </div>
      </header>

      {/* Top Section: New Deals (30s rotating summary + sorted by newest first) */}
      <div className="space-y-6">
        <DealCarousel />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {deals.map((d) => (
            <Link
              key={d.id}
              href={`/deals/${d.id}`}
              className="rounded-2xl border border-loopfi-border bg-white p-4 shadow-sm hover:border-loopfi-blue transition space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{d.startupName}</span>
                <span className="text-xs font-bold text-loopfi-blue">
                  ${Math.round(d.askUsd / 1000)}k
                </span>
              </div>
              <p className="text-xs text-slate-500">{d.sector} • {d.roundCategory}</p>
              <p className="text-xs text-slate-600 line-clamp-2">{d.shortDescription}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Section: Investor's Investment Portfolio */}
      <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
              My Investments
            </p>
            <h2 className="text-lg font-bold text-slate-900">Investment Portfolio</h2>
          </div>
          <span className="text-sm font-bold text-loopfi-navy">
            Total Invested: ${totalInvested.toLocaleString()}
          </span>
        </div>

        <div className="space-y-3">
          {investments.map((inv) => (
            <div
              key={inv.id}
              className="p-4 rounded-xl border border-loopfi-border bg-loopfi-ice flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {inv.startupName} ({inv.year})
                </div>
                <div className="text-slate-600">
                  {inv.fundingStage} • ${inv.amountInvestedUsd.toLocaleString()} • {inv.equityOwnedPct}% equity
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-emerald-700">
                  IRR {inv.irrPct}% • {inv.multipleX}x ({inv.status})
                </div>
                <div className="text-loopfi-blue">{inv.latestReportLabel}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ReferralCard />
    </main>
  );
}
