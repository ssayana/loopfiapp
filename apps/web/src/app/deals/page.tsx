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
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <p className="text-xs text-zinc-400">LoopFI Innovation Lab Inc • Phase 2</p>
          <h1 className="text-2xl font-semibold">Deals Dashboard</h1>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setStatusTab('LIVE')}
            className={`px-3 py-1.5 rounded-lg border ${statusTab === 'LIVE' ? 'bg-white text-black border-white font-semibold' : 'border-zinc-700'}`}
          >
            Live Deals
          </button>
          <button
            onClick={() => setStatusTab('CLOSED')}
            className={`px-3 py-1.5 rounded-lg border ${statusTab === 'CLOSED' ? 'bg-white text-black border-white font-semibold' : 'border-zinc-700'}`}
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
            className={`px-3 py-1.5 rounded-full border ${sector === s ? 'bg-white text-black border-white font-semibold' : 'border-zinc-700 text-zinc-300'}`}
          >
            {s}
          </button>
        ))}
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {deals.map((d) => {
          const pct = Math.min(100, Math.round((d.committedUsd / d.askUsd) * 100));
          return (
            <article key={d.id} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <Link href={`/deals/${d.id}`} className="flex items-center gap-3 group">
                  <div className="w-11 h-11 rounded-xl bg-white text-black font-bold flex items-center justify-center">
                    {d.logoText}
                  </div>
                  <div>
                    <h2 className="font-semibold text-base group-hover:underline">{d.startupName}</h2>
                    <p className="text-xs text-zinc-400">
                      {d.yearStarted} • {d.sector}
                    </p>
                  </div>
                </Link>
                <span className="text-sm font-semibold">${(d.askUsd / 1000).toFixed(0)}k</span>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">{d.shortDescription}</p>

              <div className="space-y-1.5">
                <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                  <div className="h-full bg-white" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Lead: {d.leadInvestorName}</span>
                  <span>
                    {pct}% • {d.plannedCloseDate}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-zinc-800">
                <div className="flex gap-4">
                  <button onClick={() => openRoster(d, 'COMMITTED')} className="text-sky-400 hover:underline">
                    Committed: {d.committedCount}
                  </button>
                  <button onClick={() => openRoster(d, 'INTERESTED')} className="text-sky-400 hover:underline">
                    Interested: {d.interestedCount}
                  </button>
                </div>
                <Link href={`/deals/${d.id}`} className="text-zinc-300 hover:text-white">
                  View Details →
                </Link>
              </div>

              {d.status === 'LIVE' && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => engage(d.id, 'INTERESTED')}
                    className={`py-2 rounded-lg border font-medium ${d.userEngagement === 'INTERESTED' ? 'border-white text-white' : 'border-zinc-700 text-zinc-300'}`}
                  >
                    {d.userEngagement === 'INTERESTED' ? '✓ Interested' : 'Interested'}
                  </button>
                  <button
                    onClick={() => engage(d.id, 'COMMITTED')}
                    className={`py-2 rounded-lg font-semibold ${d.userEngagement === 'COMMITTED' ? 'bg-emerald-500 text-black' : 'bg-white text-black'}`}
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
          className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"
          onClick={() => setRoster(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">{rosterTitle}</h3>
              <button onClick={() => setRoster(null)} className="text-xs text-zinc-400 hover:text-white">
                Close
              </button>
            </div>
            <p className="text-xs text-zinc-400">
              Respects each investor&apos;s LinkedIn-style visibility consent (Full Profile vs Name Only).
            </p>
            <div className="space-y-2">
              {roster.map((inv) => (
                <div key={inv.userId} className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 text-xs">
                  <div className="font-medium text-white">{inv.displayName}</div>
                  {inv.visibility === 'FULL' ? (
                    <div className="text-zinc-400">
                      {inv.roleTitle} • {inv.focusAreas?.join(', ')}
                      {inv.committedAmountUsd ? ` • $${inv.committedAmountUsd.toLocaleString()}` : ''}
                    </div>
                  ) : (
                    <div className="text-zinc-500">Profile hidden by investor consent (Name Only)</div>
                  )}
                </div>
              ))}
              {roster.length === 0 && (
                <p className="text-xs text-zinc-500">No sample roster records for this filter yet.</p>
              )}
            </div>
            {canChat && (
              <button
                onClick={() => setRoster(null)}
                className="w-full py-2 rounded-lg bg-white text-black text-xs font-semibold"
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
