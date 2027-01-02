'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import type { DealDetail } from '@loopfi/shared-types';
import { ChatRoom } from '@/components/ChatRoom';

export default function DealDetailPage() {
  const params = useParams<{ id: string }>();
  const [tier, setTier] = useState<'BASIC' | 'PREMIUM'>('BASIC');
  const [deal, setDeal] = useState<DealDetail | null>(null);
  const [canDownload, setCanDownload] = useState(false);
  const [premiumMonthly, setPremiumMonthly] = useState(19.99);
  const [signMsg, setSignMsg] = useState('');
  const [deckOpen, setDeckOpen] = useState(false);

  useEffect(() => {
    if (!deckOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setDeckOpen(false);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && ['c', 's', 'p', 'x'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deckOpen]);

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

  async function engage(status: 'INTERESTED' | 'COMMITTED') {
    if (!deal) return;
    const res = await fetch(`/api/deals/${deal.id}/engage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        committedAmountUsd: status === 'COMMITTED' ? deal.minCommitmentUsd ?? 15000 : undefined
      })
    });
    if (res.ok) {
      const updated = await res.json();
      setDeal((prev) =>
        prev
          ? {
              ...prev,
              userEngagement: updated.status,
              committedCount: updated.committedCount,
              interestedCount: updated.interestedCount,
              committedUsd: updated.committedUsd
            }
          : prev
      );
    }
  }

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
      setSignMsg('Signing session created. Check your email to complete execution.');
    }
  }

  if (!deal) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-12 text-sm text-slate-500">
        Loading deal details...
      </main>
    );
  }

  const pct = Math.min(100, Math.round((deal.committedUsd / deal.askUsd) * 100));

  return (
    <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/deals" className="text-xs font-semibold text-loopfi-blue hover:underline">
          ← Back to Deals
        </Link>
        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setTier('BASIC')}
            className={`px-3.5 py-1.5 rounded-full font-semibold ${tier === 'BASIC' ? 'bg-loopfi-blue text-white' : 'bg-white border border-loopfi-border text-slate-600'}`}
          >
            Basic (Free)
          </button>
          <button
            onClick={() => setTier('PREMIUM')}
            className={`px-3.5 py-1.5 rounded-full font-semibold ${tier === 'PREMIUM' ? 'bg-loopfi-blue text-white' : 'bg-white border border-loopfi-border text-slate-600'}`}
          >
            Premium (${premiumMonthly.toFixed(2)}/mo)
          </button>
        </div>
      </div>

      <div className="rounded-3xl overflow-hidden border border-loopfi-border shadow-sm">
        <img
          src={deal.summaryImageUrl ?? `/api/deals/${deal.id}/banner`}
          alt={`${deal.startupName} Deal Summary`}
          className="w-full h-auto block"
        />
      </div>

      {deal.status === 'LIVE' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <button
            onClick={() => engage('INTERESTED')}
            className={`py-3 rounded-full border font-semibold transition ${
              deal.userEngagement === 'INTERESTED'
                ? 'border-loopfi-blue bg-loopfi-ice text-loopfi-blue'
                : 'bg-white border-loopfi-border text-loopfi-deep hover:border-loopfi-blue'
            }`}
          >
            {deal.userEngagement === 'INTERESTED' ? '✓ Interested' : 'Express Interest'}
          </button>
          <button
            onClick={() => engage('COMMITTED')}
            className={`py-3 rounded-full font-semibold transition ${
              deal.userEngagement === 'COMMITTED'
                ? 'bg-emerald-600 text-white'
                : 'bg-loopfi-blue text-white hover:bg-loopfi-deep'
            }`}
          >
            {deal.userEngagement === 'COMMITTED' ? '✓ Committed' : 'Commit to Deal'}
          </button>
        </div>
      )}

      <header className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-loopfi-blue text-white text-xl font-bold flex items-center justify-center">
          {deal.logoText}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{deal.startupName}</h1>
          <p className="text-sm text-slate-600">
            {deal.sector}
            {deal.city ? ` • ${deal.city}, ${deal.country}` : ''}
            {deal.revenueStatus ? ` • ${deal.revenueStatus}` : ''}
          </p>
        </div>
      </header>

      <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-3">
        <div className="flex justify-between text-sm font-semibold text-slate-900">
          <span>${deal.committedUsd.toLocaleString()} committed of ${deal.askUsd.toLocaleString()}</span>
          <span className="text-loopfi-blue">{pct}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-loopfi-ice overflow-hidden">
          <div className="h-full bg-loopfi-blue" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between text-xs text-slate-500">
          <span>{deal.committedCount} Committed • {deal.interestedCount} Interested</span>
          {deal.minCommitmentUsd && <span>Min Commitment: ${deal.minCommitmentUsd.toLocaleString()}</span>}
        </div>
      </section>

      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3.5 rounded-xl border border-loopfi-border bg-white shadow-sm">
          <div className="text-slate-500">Round / Instrument</div>
          <div className="font-bold text-slate-900 mt-1">{deal.roundCategory} • {deal.instrument}</div>
        </div>
        <div className="p-3.5 rounded-xl border border-loopfi-border bg-white shadow-sm">
          <div className="text-slate-500">Lead Carry</div>
          <div className="font-bold text-loopfi-blue mt-1">{deal.leadCarryPct}%</div>
        </div>
        <div className="p-3.5 rounded-xl border border-loopfi-border bg-white shadow-sm">
          <div className="text-slate-500">Exit Profit Carry</div>
          <div className="font-bold text-loopfi-blue mt-1">{deal.exitCarryPct}%</div>
        </div>
        {deal.preMoneyValuationUsd && (
          <div className="p-3.5 rounded-xl border border-loopfi-border bg-white shadow-sm">
            <div className="text-slate-500">Pre-Money Val.</div>
            <div className="font-bold text-slate-900 mt-1">${(deal.preMoneyValuationUsd / 1_000_000).toFixed(1)}M</div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-2 text-sm">
        <h2 className="font-bold text-slate-900">Lead Angel Thesis Memo</h2>
        <p className="text-slate-600 leading-relaxed">
          “{deal.leadThesisMemo}” — <span className="text-loopfi-deep font-medium">{deal.leadInvestorName}</span>
        </p>
      </section>

      <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-3 text-sm">
        <h2 className="font-bold text-slate-900">Documents &amp; Due Diligence ({tier})</h2>
        <div className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-loopfi-ice">
          <span>Pitch Deck</span>
          <button
            type="button"
            onClick={() => setDeckOpen(true)}
            className="text-xs font-semibold text-loopfi-blue hover:text-loopfi-deep underline"
          >
            View Pitch Deck
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-loopfi-ice">
          <span>Download Deck &amp; Pitch Videos</span>
          {canDownload ? (
            <a
              href={`/api/deals/${deal.id}/pitch-deck`}
              download
              className="text-emerald-600 text-xs font-semibold underline hover:text-emerald-700"
            >
              Download PDF
            </a>
          ) : (
            <span className="text-xs text-slate-500 flex items-center gap-2">
              <span className="font-medium text-slate-600">Premium Feature</span>
              <Link href="/pricing" className="text-loopfi-blue font-semibold underline hover:text-loopfi-deep">
                Upgrade
              </Link>
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 py-2">
          <span>Due Diligence &amp; Risk Assessment</span>
          {canDownload ? (
            <span className="text-emerald-600 text-xs font-semibold">
              {deal.dueDiligenceSummary ?? 'Unlocked'}
            </span>
          ) : (
            <span className="text-xs text-slate-500 flex items-center gap-2">
              <span className="font-medium text-slate-600">Premium Feature</span>
              <Link href="/pricing" className="text-loopfi-blue font-semibold underline hover:text-loopfi-deep">
                Upgrade
              </Link>
            </span>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-loopfi-blue/30 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-sm text-slate-900">SAFE / CCPS E-Signature</h2>
          <p className="text-xs text-slate-500">Sign electronically and save a copy to your Portfolio Vault.</p>
          {signMsg && <p className="text-xs text-emerald-600 font-medium mt-1">{signMsg}</p>}
        </div>
        <button
          onClick={requestSafeSign}
          className="px-5 py-2.5 rounded-full bg-loopfi-blue text-white text-xs font-semibold hover:bg-loopfi-deep"
        >
          Review & Sign {deal.instrument}
        </button>
      </section>

      {deal.foundingTeam.length > 0 && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-2 text-sm">
          <h2 className="font-bold text-slate-900">Founding Team</h2>
          {deal.foundingTeam.map((m) => (
            <div key={m.name} className="text-slate-600 text-xs">
              <strong className="text-slate-900">{m.name}</strong> — {m.role}
            </div>
          ))}
        </section>
      )}

      <ChatRoom
        roomId={`deal-${deal.id}`}
        title={`${deal.startupName} — Deal Group Chat`}
        subtitle="Dedicated room for interested investors and founders to discuss terms and close this deal."
      />

      {deckOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pitch-deck-viewer-title"
          onClick={() => setDeckOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-loopfi-border bg-white p-6 shadow-2xl space-y-5 select-none"
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
            onCopy={(e) => e.preventDefault()}
            onCut={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
          >
            {/* Diagonal subtle watermark */}
            <div className="pointer-events-none select-none fixed sm:absolute inset-0 flex items-center justify-center opacity-[0.045] overflow-hidden rounded-3xl">
              <span className="text-4xl sm:text-5xl font-extrabold text-loopfi-navy -rotate-24 tracking-widest whitespace-nowrap">
                LOOPFI • VIEW ONLY
              </span>
            </div>

            <div className="relative flex items-start justify-between gap-4 border-b border-loopfi-border pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
                  Pitch Deck • View Only
                </p>
                <h2 id="pitch-deck-viewer-title" className="text-xl font-bold text-slate-900">
                  {deal.startupName}
                </h2>
                <p className="text-xs text-slate-500">
                  {deal.sector} • {deal.roundCategory} • {deal.instrument} • Est. {deal.yearStarted}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeckOpen(false)}
                className="px-3 py-1 rounded-full border border-loopfi-border text-xs font-semibold text-slate-600 hover:bg-loopfi-ice transition"
              >
                Close
              </button>
            </div>

            {/* Slide 1: Overview */}
            <div className="relative rounded-2xl bg-gradient-to-br from-[#0A3B7A] via-[#0B5EC7] to-[#1A82F7] text-white p-5 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-blue-100">
                Slide 1 — Executive Summary
              </p>
              <p className="text-sm leading-relaxed">{deal.shortDescription}</p>
              {deal.mission && (
                <p className="text-xs text-blue-100">
                  <strong className="text-white">Mission:</strong> {deal.mission}
                </p>
              )}
              {deal.usp && (
                <p className="text-xs text-blue-100">
                  <strong className="text-white">USP:</strong> {deal.usp}
                </p>
              )}
            </div>

            {/* Slide 2: Fundraising & Metrics */}
            <div className="relative rounded-2xl border border-loopfi-border bg-loopfi-ice/70 p-5 space-y-3 text-xs">
              <p className="text-[10px] font-bold uppercase tracking-widest text-loopfi-blue">
                Slide 2 — Round Terms &amp; Traction
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-white border border-loopfi-border p-3">
                  <div className="text-slate-500">Round Ask</div>
                  <div className="font-bold text-slate-900 mt-0.5">${deal.askUsd.toLocaleString()}</div>
                </div>
                <div className="rounded-xl bg-white border border-loopfi-border p-3">
                  <div className="text-slate-500">Committed</div>
                  <div className="font-bold text-loopfi-blue mt-0.5">{pct}% (${deal.committedUsd.toLocaleString()})</div>
                </div>
                <div className="rounded-xl bg-white border border-loopfi-border p-3">
                  <div className="text-slate-500">Target Close</div>
                  <div className="font-bold text-slate-900 mt-0.5">{deal.plannedCloseDate}</div>
                </div>
              </div>
              {deal.keyMetrics.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {deal.keyMetrics.map((m) => (
                    <div key={m.label} className="rounded-lg bg-white border border-loopfi-border px-3 py-2">
                      <div className="text-[10px] text-slate-500">{m.label}</div>
                      <div className="font-bold text-slate-900">{m.value}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Slide 3: Lead Thesis & Team */}
            <div className="relative rounded-2xl border border-loopfi-border bg-white p-5 space-y-3 text-xs">
              <p className="text-[10px] font-bold uppercase tracking-widest text-loopfi-blue">
                Slide 3 — Thesis &amp; Founding Team
              </p>
              {deal.leadThesisMemo && (
                <p className="text-slate-600 leading-relaxed">
                  “{deal.leadThesisMemo}” — <strong className="text-loopfi-deep">{deal.leadInvestorName}</strong>
                </p>
              )}
              {deal.foundingTeam.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {deal.foundingTeam.map((m) => (
                    <span
                      key={m.name}
                      className="px-3 py-1 rounded-full bg-loopfi-ice border border-loopfi-border text-slate-700"
                    >
                      <strong>{m.name}</strong> — {m.role}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-loopfi-border text-xs">
              {!canDownload ? (
                <span className="text-slate-500">
                  Copy &amp; download disabled.{' '}
                  <Link href="/pricing" className="text-loopfi-blue font-semibold underline hover:text-loopfi-deep">
                    Upgrade to Premium
                  </Link>{' '}
                  to download the full deck.
                </span>
              ) : (
                <a
                  href={`/api/deals/${deal.id}/pitch-deck`}
                  download
                  className="text-loopfi-blue font-semibold underline hover:text-loopfi-deep"
                >
                  Download PDF
                </a>
              )}
              <button
                type="button"
                onClick={() => setDeckOpen(false)}
                className="px-5 py-2 rounded-full bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
