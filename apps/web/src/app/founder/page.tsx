'use client';

import { useEffect, useState } from 'react';
import type { FounderDiscoveredInvestor } from '@loopfi/shared-types';

export default function FounderPage() {
  const [query, setQuery] = useState('');
  const [investors, setInvestors] = useState<FounderDiscoveredInvestor[]>([]);
  const [targets, setTargets] = useState<string[]>(['disc-1']);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    fetch(`/api/founder/investors?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setInvestors(d.investors ?? []))
      .catch(() => {});
  }, [query]);

  function toggleTarget(id: string) {
    setTargets((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-6">
      <header className="border-b border-zinc-800 pb-4">
        <p className="text-xs text-zinc-400">LoopFI Founder Hub • Phase 3</p>
        <h1 className="text-2xl font-semibold">Fundraising Dashboard & Investor Discovery</h1>
      </header>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
        <div className="flex justify-between text-sm font-medium">
          <span>Goal: $1,000,000 Raise</span>
          <span>50% Raised</span>
        </div>
        <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden">
          <div className="h-full bg-white w-1/2" />
        </div>
        <div className="grid grid-cols-3 gap-4 text-center text-xs pt-1">
          <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="text-xl font-bold">64</div>
            <div className="text-zinc-400">Attended Pitch</div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="text-xl font-bold">31</div>
            <div className="text-zinc-400">Liked</div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="text-xl font-bold text-emerald-400">20</div>
            <div className="text-zinc-400">Committed</div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-sm">Investor Discovery (PII Masked)</h2>
            <p className="text-xs text-zinc-400">
              Full address, email, and phone number are never shown to founders.
            </p>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search industry, city, profession..."
            className="rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs w-64"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {investors.map((inv) => {
            const saved = targets.includes(inv.userId);
            return (
              <div
                key={inv.userId}
                className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="text-sm font-semibold">{inv.displayName}</div>
                  <div className="text-zinc-400">
                    {inv.city} • {inv.profession}
                  </div>
                  <div className="text-zinc-300">Focus: {inv.focusAreas.join(', ')}</div>
                  <div className="text-zinc-500">{inv.experienceLevel}</div>
                </div>
                <button
                  onClick={() => toggleTarget(inv.userId)}
                  className={`px-3 py-1.5 rounded-lg border font-medium ${saved ? 'bg-white text-black border-white' : 'border-zinc-700 text-zinc-300'}`}
                >
                  {saved ? '★ Target' : '☆ Save'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
