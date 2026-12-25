'use client';

import { useState } from 'react';
import type { CopilotCard } from '@loopfi/sdui-schema';

export default function CopilotPage() {
  const [tier, setTier] = useState<'BASIC' | 'PREMIUM'>('BASIC');
  const [card, setCard] = useState<CopilotCard | null>(null);
  const [upsell, setUpsell] = useState<CopilotCard | null>(null);

  async function runIntent(intent: 'compare_deals' | 'draft_founder_update') {
    const res = await fetch('/api/copilot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intent, tier })
    });
    const data = await res.json();
    setCard(data.card ?? null);
    setUpsell(data.upsell ?? null);
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-12 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <p className="text-xs text-zinc-400">Phase 1 Agentic UI</p>
          <h1 className="text-2xl font-semibold">LoopFI Copilot</h1>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setTier('BASIC')}
            className={`px-3 py-1.5 rounded-lg border ${tier === 'BASIC' ? 'bg-white text-black border-white' : 'border-zinc-700'}`}
          >
            Basic (Free)
          </button>
          <button
            onClick={() => setTier('PREMIUM')}
            className={`px-3 py-1.5 rounded-lg border ${tier === 'PREMIUM' ? 'bg-white text-black border-white' : 'border-zinc-700'}`}
          >
            Premium ($19.99/mo)
          </button>
        </div>
      </header>

      <div className="flex gap-3 text-sm">
        <button onClick={() => runIntent('compare_deals')} className="px-4 py-2 rounded-lg bg-white text-black font-semibold">
          Compare Live Deals
        </button>
        <button onClick={() => runIntent('draft_founder_update')} className="px-4 py-2 rounded-lg border border-zinc-700 font-semibold">
          Draft Founder Update
        </button>
      </div>

      {card?.kind === 'deal_comparison' && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3">
          <h2 className="font-semibold">{card.title} ({card.tierEnforced})</h2>
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2">Startup</th>
                <th className="py-2">Sector</th>
                <th className="py-2">Ask</th>
                <th className="py-2">Funded</th>
                <th className="py-2">DD Score</th>
              </tr>
            </thead>
            <tbody>
              {card.rows.map((r) => (
                <tr key={r.dealId} className="border-b border-zinc-900">
                  <td className="py-2 font-medium">{r.startupName}</td>
                  <td className="py-2 text-zinc-400">{r.sector}</td>
                  <td className="py-2">${(r.askUsd / 1000).toFixed(0)}k</td>
                  <td className="py-2">{r.fundedPct}%</td>
                  <td className="py-2">{r.ddScore ?? 'Locked'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {card?.kind === 'founder_update_draft' && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-2 text-sm">
          <h2 className="font-semibold">{card.title}</h2>
          <p className="text-zinc-400">Subject: {card.subject}</p>
          <p className="text-zinc-200 leading-relaxed">{card.body}</p>
          <p className="text-xs text-emerald-400">Audience: {card.audienceLabel}</p>
        </section>
      )}

      {upsell?.kind === 'tier_upsell' && (
        <section className="rounded-2xl border border-zinc-700 bg-zinc-900/50 p-5 space-y-1 text-sm">
          <h3 className="font-semibold">{upsell.title}</h3>
          <p className="text-zinc-300">{upsell.message}</p>
          <p className="text-xs text-zinc-400">
            ${upsell.monthlyPriceUsd.toFixed(2)}/mo or ${upsell.annualPriceUsd.toFixed(2)}/yr (2 months free)
          </p>
        </section>
      )}
    </main>
  );
}
