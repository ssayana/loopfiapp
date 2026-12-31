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
    <main className="max-w-4xl mx-auto px-6 py-12 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-loopfi-border pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">Phase 1 Agentic UI</p>
          <h1 className="text-2xl font-bold text-slate-900">LoopFI Copilot</h1>
        </div>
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
            Premium ($19.99/mo)
          </button>
        </div>
      </header>

      <div className="flex flex-wrap gap-3 text-sm">
        <button onClick={() => runIntent('compare_deals')} className="px-5 py-2.5 rounded-full bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep">
          Compare Live Deals
        </button>
        <button onClick={() => runIntent('draft_founder_update')} className="px-5 py-2.5 rounded-full bg-white border border-loopfi-border text-loopfi-deep font-semibold hover:border-loopfi-blue">
          Draft Founder Update
        </button>
      </div>

      {card?.kind === 'deal_comparison' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-3 overflow-x-auto">
          <h2 className="font-bold text-slate-900">{card.title} ({card.tierEnforced})</h2>
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-loopfi-border text-slate-500">
                <th className="py-2">Startup</th>
                <th className="py-2">Sector</th>
                <th className="py-2">Ask</th>
                <th className="py-2">Funded</th>
                <th className="py-2">DD Score</th>
              </tr>
            </thead>
            <tbody>
              {card.rows.map((r) => (
                <tr key={r.dealId} className="border-b border-loopfi-ice">
                  <td className="py-2 font-semibold text-slate-900">{r.startupName}</td>
                  <td className="py-2 text-slate-600">{r.sector}</td>
                  <td className="py-2">${(r.askUsd / 1000).toFixed(0)}k</td>
                  <td className="py-2 text-loopfi-blue font-semibold">{r.fundedPct}%</td>
                  <td className="py-2">{r.ddScore ?? 'Locked'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {card?.kind === 'founder_update_draft' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-2 text-sm">
          <h2 className="font-bold text-slate-900">{card.title}</h2>
          <p className="text-slate-500">Subject: {card.subject}</p>
          <p className="text-slate-700 leading-relaxed">{card.body}</p>
          <p className="text-xs text-emerald-700 font-semibold">Audience: {card.audienceLabel}</p>
        </section>
      )}

      {upsell?.kind === 'tier_upsell' && (
        <section className="rounded-2xl border border-loopfi-blue/40 bg-white p-5 shadow-sm space-y-1 text-sm">
          <h3 className="font-bold text-loopfi-navy">{upsell.title}</h3>
          <p className="text-slate-600">{upsell.message}</p>
          <p className="text-xs text-loopfi-blue font-semibold">
            ${upsell.monthlyPriceUsd.toFixed(2)}/mo or ${upsell.annualPriceUsd.toFixed(2)}/yr (2 months free)
          </p>
        </section>
      )}
    </main>
  );
}
