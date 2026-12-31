'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { DealDetail, InvestorRosterEntry } from '@loopfi/shared-types';

const SECTORS = ['All', 'Enterprise SaaS', 'HealthTech', 'ClimateTech'];

export default function DealsPage() {
  const [statusTab, setStatusTab] = useState<'LIVE' | 'CLOSED'>('LIVE');
  const [sector, setSector] = useState('All');
  const [deals, setDeals] = useState<DealDetail[]>([]);
  const [rosterTitle, setRosterTitle] = useState('');
  const [roster, setRoster] = useState<InvestorRosterEntry[] | null>(null);
  const [canChat, setCanChat] = useState(false);

  async function loadDeals() {
    const params = new URLSearchParams({ status: statusTab });
    if (sector !== 'All') params.set('sector', sector);
    const res = await fetch(`/api/deals?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setDeals(data.deals);
    }
  }

  useEffect(() => {
    loadDeals().catch(() => {});
  }, [statusTab, sector]);

  async function engage(dealId: string, status: 'INTERESTED' | 'COMMITTED') {
    const res = await fetch(`/api/deals/${dealId}/engage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, committedAmountUsd: status === 'COMMITTED' ? 15000 : undefined })
    });
    if (res.ok) loadDeals();
  }

  async function openRoster(deal: DealDetail, status: 'INTERESTED' | 'COMMITTED') {
    const res = await fetch(`/api/deals/${deal.id}/roster?status=${status}`);
    if (!res.ok) return;
    const data = await res.json();
    setRosterTitle(`${deal.startupName} — ${status === 'COMMITTED' ? 'Committed' : 'Interested'} (${data.count})`);
    setRoster(data.investors);
    setCanChat(Boolean(data.canSpinOutGroupChat));
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-loopfi-border pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">LoopFI Deal Flow</p>
          <h1 className="text-2xl font-bold text-slate-900">Deals Dashboard</h1>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setStatusTab('LIVE')}
            className={`px-4 py-1.5 rounded-full font-semibold transition ${statusTab === 'LIVE' ? 'bg-loopfi-blue text-white' : 'bg-white border border-loopfi-border text-slate-600'}`}
          >
            Live Deals
          </button>
          <button
            onClick={() => setStatusTab('CLOSED')}
            className={`px-4 py-1.5 rounded-full font-semibold transition ${statusTab === 'CLOSED' ? 'bg-loopfi-blue text-white' : 'bg-white border border-loopfi-border text-slate-600'}`}
          >
            Closed Deals
          </button>
        </div>
      </header>

      <div className="flex flex-wrap gap-2 text-xs">
        {SECTORS.map((s) => (
          <button
            key={s}
            onClick={() => setSector(s)}
            className={`px-3.5 py-1.5 rounded-full font-medium transition ${sector === s ? 'bg-loopfi-navy text-white' : 'bg-white border border-loopfi-border text-slate-600 hover:border-loopfi-blue'}`}
          >
            {s}
          </button>
        ))}
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {deals.map((d) => {
          const pct = Math.min(100, Math.round((d.committedUsd / d.askUsd) * 100));
          return (
            <article key={d.id} className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-3">
                <Link href={`/deals/${d.id}`} className="flex items-center gap-3 group">
                  <div className="w-11 h-11 rounded-xl bg-loopfi-blue text-white font-bold flex items-center justify-center">
                    {d.logoText}
                  </div>
                  <div>
                    <h2 className="font-bold text-base text-slate-900 group-hover:text-loopfi-blue">{d.startupName}</h2>
                    <p className="text-xs text-slate-500">
                      {d.yearStarted} • {d.sector}
                    </p>
                  </div>
                </Link>
                <span className="text-sm font-bold text-loopfi-navy">${(d.askUsd / 1000).toFixed(0)}k</span>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{d.shortDescription}</p>

              <div className="space-y-1.5">
                <div className="h-2 rounded-full bg-loopfi-ice overflow-hidden">
                  <div className="h-full bg-loopfi-blue" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Lead: {d.leadInvestorName}</span>
                  <span>{pct}% • {d.plannedCloseDate}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-loopfi-border">
                <div className="flex gap-4">
                  <button onClick={() => openRoster(d, 'COMMITTED')} className="text-loopfi-blue font-medium hover:underline">
                    Committed: {d.committedCount}
                  </button>
                  <button onClick={() => openRoster(d, 'INTERESTED')} className="text-loopfi-blue font-medium hover:underline">
                    Interested: {d.interestedCount}
                  </button>
                </div>
                <Link href={`/deals/${d.id}`} className="text-loopfi-deep font-semibold hover:underline">
                  View Details →
                </Link>
              </div>

              {d.status === 'LIVE' && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => engage(d.id, 'INTERESTED')}
                    className={`py-2 rounded-lg border font-semibold ${d.userEngagement === 'INTERESTED' ? 'border-loopfi-blue bg-loopfi-ice text-loopfi-blue' : 'border-loopfi-border text-slate-600 hover:bg-loopfi-ice'}`}
                  >
                    {d.userEngagement === 'INTERESTED' ? '✓ Interested' : 'Interested'}
                  </button>
                  <button
                    onClick={() => engage(d.id, 'COMMITTED')}
                    className={`py-2 rounded-lg font-semibold ${d.userEngagement === 'COMMITTED' ? 'bg-emerald-600 text-white' : 'bg-loopfi-blue text-white hover:bg-loopfi-deep'}`}
                  >
                    {d.userEngagement === 'COMMITTED' ? '✓ Committed' : 'Commit'}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {roster && (
        <div
          className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50"
          onClick={() => setRoster(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-loopfi-border bg-white p-5 space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">{rosterTitle}</h3>
              <button onClick={() => setRoster(null)} className="text-xs text-slate-500 hover:text-loopfi-blue">
                Close
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Respects each investor&apos;s LinkedIn-style visibility consent (Full Profile vs Name Only).
            </p>
            <div className="space-y-2">
              {roster.map((inv) => (
                <div key={inv.userId} className="p-3 rounded-lg border border-loopfi-border bg-loopfi-ice text-xs">
                  <div className="font-semibold text-slate-900">{inv.displayName}</div>
                  {inv.visibility === 'FULL' ? (
                    <div className="text-slate-600">
                      {inv.roleTitle} • {inv.focusAreas?.join(', ')}
                      {inv.committedAmountUsd ? ` • $${inv.committedAmountUsd.toLocaleString()}` : ''}
                    </div>
                  ) : (
                    <div className="text-slate-500">Profile hidden by investor consent (Name Only)</div>
                  )}
                </div>
              ))}
              {roster.length === 0 && (
                <p className="text-xs text-slate-500">No sample roster records for this filter yet.</p>
              )}
            </div>
            {canChat && (
              <button
                onClick={() => setRoster(null)}
                className="w-full py-2 rounded-lg bg-loopfi-blue text-white text-xs font-semibold hover:bg-loopfi-deep"
              >
                Spin Out Interested Investors Group Chat
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
