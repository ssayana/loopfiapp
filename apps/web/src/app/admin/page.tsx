'use client';

import { useEffect, useState } from 'react';
import type { PaymentProviderType } from '@loopfi/shared-types';

export default function AdminConsolePage() {
  const [leadCarry, setLeadCarry] = useState(2);
  const [exitCarry, setExitCarry] = useState(12);
  const [premiumPrice, setPremiumPrice] = useState(19.99);
  const [provider, setProvider] = useState<PaymentProviderType>('PAYVELA');
  const [savedMsg, setSavedMsg] = useState('');
  const [wave1Done, setWave1Done] = useState(false);
  const [wave2Done, setWave2Done] = useState(false);
  const [blastMsg, setBlastMsg] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        setLeadCarry(d.defaultLeadCarryPct);
        setExitCarry(d.defaultExitCarryPct);
        setPremiumPrice(d.premiumMonthlyPriceUsd);
        setProvider(d.primaryPaymentProvider);
      })
      .catch(() => {});
  }, []);

  async function saveSettings() {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        defaultLeadCarryPct: Number(leadCarry),
        defaultExitCarryPct: Number(exitCarry),
        premiumMonthlyPriceUsd: Number(premiumPrice),
        annualFreeMonths: 2,
        primaryPaymentProvider: provider
      })
    });
    if (res.ok) setSavedMsg('Settings saved live.');
  }

  async function sendWave(wave: 1 | 2) {
    const res = await fetch('/api/email-blasts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealId: 'aura-health', wave })
    });
    const data = await res.json();
    if (res.ok) {
      if (wave === 1) setWave1Done(true);
      else setWave2Done(true);
      setBlastMsg(
        `Wave ${wave} sent to ${data.recipientCount} investors (${data.skippedDuplicates} duplicates skipped).`
      );
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      <header className="border-b border-zinc-800 pb-4">
        <p className="text-xs text-zinc-400">LoopFI Innovation Lab Inc / Admin Console</p>
        <h1 className="text-2xl font-semibold">Platform Settings & Wave Email Blast</h1>
      </header>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
        <h2 className="text-lg font-medium">Configurable Carry, Pricing & Payments</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <label className="space-y-1">
            <span className="text-zinc-400 text-xs">Lead Carry (%)</span>
            <input
              type="number"
              step="0.5"
              value={leadCarry}
              onChange={(e) => setLeadCarry(Number(e.target.value))}
              className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400 text-xs">Exit Profit Carry (%)</span>
            <input
              type="number"
              step="0.5"
              value={exitCarry}
              onChange={(e) => setExitCarry(Number(e.target.value))}
              className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400 text-xs">Premium Price ($/mo)</span>
            <input
              type="number"
              step="0.01"
              value={premiumPrice}
              onChange={(e) => setPremiumPrice(Number(e.target.value))}
              className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400 text-xs">Payment Provider</span>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as PaymentProviderType)}
              className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2"
            >
              <option value="PAYVELA">PayVela (Primary)</option>
              <option value="STRIPE">Stripe (Fallback)</option>
            </select>
          </label>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={saveSettings}
            className="px-4 py-2 rounded-lg bg-white text-black text-sm font-semibold hover:bg-zinc-200"
          >
            Save Settings
          </button>
          <span className="text-xs text-zinc-400">
            Annual Premium: ${(premiumPrice * 10).toFixed(2)}/yr (2 months free)
          </span>
          {savedMsg && <span className="text-xs text-emerald-400">{savedMsg}</span>}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Wave-Based Deal Email Blast (AWS SES)</h2>
          <span className="text-xs text-zinc-400">$0.10 per 1,000 emails</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-3">
            <h3 className="font-medium text-sm">Wave 1 — Priority Early Access</h3>
            <p className="text-xs text-zinc-400">Premium subscribers + Existing portfolio investors (42 recipients).</p>
            <button
              onClick={() => sendWave(1)}
              disabled={wave1Done}
              className="px-4 py-2 rounded-lg bg-white text-black text-xs font-semibold disabled:opacity-40"
            >
              {wave1Done ? 'Wave 1 Sent' : 'Send Wave 1 Now'}
            </button>
          </div>
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-3">
            <h3 className="font-medium text-sm">Wave 2 — New / Basic Investors</h3>
            <p className="text-xs text-zinc-400">Remaining accredited investors with automatic duplicate exclusion.</p>
            <button
              onClick={() => sendWave(2)}
              disabled={!wave1Done || wave2Done}
              className="px-4 py-2 rounded-lg bg-white text-black text-xs font-semibold disabled:opacity-40"
            >
              {wave2Done ? 'Wave 2 Sent' : 'Send Wave 2 (Deduplicated)'}
            </button>
          </div>
        </div>
        {blastMsg && <p className="text-xs text-emerald-400">{blastMsg}</p>}
      </section>
    </main>
  );
}
