'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import type { DealDetail } from '@loopfi/shared-types';

export default function DealDetailPage() {
  const params = useParams<{ id: string }>();
  const [tier, setTier] = useState<'BASIC' | 'PREMIUM'>('BASIC');
  const [deal, setDeal] = useState<DealDetail | null>(null);
  const [canDownload, setCanDownload] = useState(false);
  const [premiumMonthly, setPremiumMonthly] = useState(19.99);
  const [signMsg, setSignMsg] = useState('');

  useEffect(() => {
    fetch(`/api/deals/${params.id}?tier=${tier}`)
      .then((r) => r.json())
      .then((data) => {
        setDeal(data.deal);
        setCanDownload(Boolean(data.entitlements?.canDownloadDeck));
        if (data.pricing?.premiumMonthlyUsd) setPremiumMonthly(data.pricing.premiumMonthlyUsd);
      })
      .catch(() => {});
  }, [params.id, tier]);

  async function requestSafeSign() {
    if (!deal) return;
    const res = await fetch(`/api/deals/${deal.id}/sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        investorName: 'Demo Accredited Investor',
        investorEmail: 'investor@loopfi.vc',
        amountUsd: deal.minCommitmentUsd ?? 15000
      })
    });
    const data = await res.json();
    if (res.ok) {
      setSignMsg(`Documenso session created: ${data.session.documentId} (${data.session.status})`);
    }
  }

  if (!deal) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-12 text-sm text-zinc-400">
        Loading deal details...
      </main>
    );
  }

  const pct = Math.min(100, Math.round((deal.committedUsd / deal.askUsd) * 100));

  return (
    <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/deals" className="text-xs text-zinc-400 hover:text-white">
          ← Back to Deals
        </Link>
        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setTier('BASIC')}
            className={`px-3 py-1.5 rounded-lg border ${tier === 'BASIC' ? 'bg-white text-black border-white font-semibold' : 'border-zinc-700'}`}
          >
            Basic (Free)
          </button>
          <button
            onClick={() => setTier('PREMIUM')}
            className={`px-3 py-1.5 rounded-lg border ${tier === 'PREMIUM' ? 'bg-white text-black border-white font-semibold' : 'border-zinc-700'}`}
          >
            Premium (${premiumMonthly.toFixed(2)}/mo)
          </button>
        </div>
      </div>

      <header className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-white text-black text-xl font-bold flex items-center justify-center">
          {deal.logoText}
        </div>
        <div>
          <h1 className="text-2xl font-semibold">{deal.startupName}</h1>
          <p className="text-sm text-zinc-400">
            {deal.sector}
            {deal.city ? ` • ${deal.city}, ${deal.country}` : ''}
            {deal.revenueStatus ? ` • ${deal.revenueStatus}` : ''}
          </p>
        </div>
      </header>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3">
        <div className="flex justify-between text-sm font-medium">
          <span>
            ${deal.committedUsd.toLocaleString()} committed of ${deal.askUsd.toLocaleString()}
          </span>
          <span>{pct}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden">
          <div className="h-full bg-white" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between text-xs text-zinc-400">
          <span>
            {deal.committedCount} Committed • {deal.interestedCount} Interested
          </span>
          {deal.minCommitmentUsd && <span>Min Commitment: ${deal.minCommitmentUsd.toLocaleString()}</span>}
        </div>
      </section>

      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-950">
          <div className="text-zinc-400">Round / Instrument</div>
          <div className="font-semibold mt-1">
            {deal.roundCategory} • {deal.instrument}
          </div>
        </div>
        <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-950">
          <div className="text-zinc-400">Lead Carry</div>
          <div className="font-semibold mt-1">{deal.leadCarryPct}%</div>
        </div>
        <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-950">
          <div className="text-zinc-400">Exit Profit Carry</div>
          <div className="font-semibold mt-1">{deal.exitCarryPct}%</div>
        </div>
        {deal.preMoneyValuationUsd && (
          <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-950">
            <div className="text-zinc-400">Pre-Money Val.</div>
            <div className="font-semibold mt-1">
              ${(deal.preMoneyValuationUsd / 1_000_000).toFixed(1)}M
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-2 text-sm">
        <h2 className="font-semibold">Lead Angel Thesis Memo</h2>
        <p className="text-zinc-300 leading-relaxed">
          “{deal.leadThesisMemo}” — <span className="text-zinc-400">{deal.leadInvestorName}</span>
        </p>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3 text-sm">
        <h2 className="font-semibold">Documents & Due Diligence ({tier})</h2>
        <div className="flex justify-between py-2 border-b border-zinc-900">
          <span>View Pitch Deck</span>
          <span className="text-emerald-400 text-xs font-medium">Unlocked (Basic Free)</span>
        </div>
        <div className="flex justify-between py-2 border-b border-zinc-900">
          <span>Download Deck & Pitch Videos</span>
          <span className={`text-xs ${canDownload ? 'text-emerald-400 font-medium' : 'text-zinc-500'}`}>
            {canDownload ? 'Unlocked' : `Locked — Premium ($${premiumMonthly.toFixed(2)}/mo)`}
          </span>
        </div>
        <div className="flex justify-between py-2">
          <span>Due Diligence & Risk Assessment</span>
          <span className={`text-xs ${canDownload ? 'text-emerald-400 font-medium' : 'text-zinc-500'}`}>
            {deal.dueDiligenceSummary ?? `Locked — Premium ($${premiumMonthly.toFixed(2)}/mo)`}
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-sm">SAFE / CCPS E-Signature (Documenso)</h2>
          <p className="text-xs text-zinc-400">Open-source, near-$0 cost signing session archived to Investor Vault.</p>
          {signMsg && <p className="text-xs text-emerald-400 mt-1">{signMsg}</p>}
        </div>
        <button
          onClick={requestSafeSign}
          className="px-4 py-2 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200"
        >
          Review & Sign {deal.instrument}
        </button>
      </section>

      {deal.foundingTeam.length > 0 && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-2 text-sm">
          <h2 className="font-semibold">Founding Team</h2>
          {deal.foundingTeam.map((m) => (
            <div key={m.name} className="text-zinc-300 text-xs">
              <strong>{m.name}</strong> — {m.role}
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
