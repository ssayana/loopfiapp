'use client';

import { useEffect, useState } from 'react';
import type {
  AdminInvestorApproval,
  MasterCountry,
  PaymentProviderType
} from '@loopfi/shared-types';

export default function AdminConsolePage() {
  const [leadCarry, setLeadCarry] = useState(2);
  const [exitCarry, setExitCarry] = useState(12);
  const [premiumPrice, setPremiumPrice] = useState(19.99);
  const [provider, setProvider] = useState<PaymentProviderType>('PAYVELA');
  const [savedMsg, setSavedMsg] = useState('');
  const [wave1Done, setWave1Done] = useState(false);
  const [wave2Done, setWave2Done] = useState(false);
  const [blastMsg, setBlastMsg] = useState('');
  const [countryQuery, setCountryQuery] = useState('');
  const [countries, setCountries] = useState<MasterCountry[]>([]);
  const [approvals, setApprovals] = useState<AdminInvestorApproval[]>([]);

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

    fetch('/api/admin/approvals')
      .then((r) => r.json())
      .then((d) => setApprovals(d.approvals ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (countryQuery) params.set('q', countryQuery);
    fetch(`/api/admin/masters/countries?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setCountries(d.countries ?? []))
      .catch(() => {});
  }, [countryQuery]);

  async function toggleCountry(code: string, isActive: boolean) {
    const res = await fetch('/api/admin/masters/countries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, isActive })
    });
    if (res.ok) {
      setCountries((prev) =>
        prev.map((c) => (c.code === code ? { ...c, isActive } : c))
      );
    }
  }

  async function setApproval(userId: string, status: 'APPROVED' | 'REJECTED') {
    const res = await fetch('/api/admin/approvals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, status })
    });
    if (res.ok) {
      setApprovals((prev) =>
        prev.map((a) => (a.userId === userId ? { ...a, status } : a))
      );
    }
  }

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

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-400">Masters - Countries (Alphabetical)</p>
            <h2 className="text-lg font-medium">Master Data Management</h2>
          </div>
          <input
            value={countryQuery}
            onChange={(e) => setCountryQuery(e.target.value)}
            placeholder="Search country..."
            className="rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-1.5 text-xs w-56"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2 pr-3"><input type="checkbox" /> Select All</th>
                <th className="py-2 pr-3">Country</th>
                <th className="py-2 pr-3">Code</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {countries.map((c) => (
                <tr key={c.code} className="border-b border-zinc-900">
                  <td className="py-2 pr-3"><input type="checkbox" /></td>
                  <td className="py-2 pr-3 font-medium">{c.name}</td>
                  <td className="py-2 pr-3 text-zinc-400">{c.code}</td>
                  <td className="py-2 pr-3">
                    <span className={c.isActive ? 'text-emerald-400' : 'text-rose-400'}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-2">
                    <button
                      onClick={() => toggleCountry(c.code, !c.isActive)}
                      className="text-sky-400 hover:underline"
                    >
                      {c.isActive ? 'Make Inactive' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
        <h2 className="text-lg font-medium">Investor Approval Queue (Select → View → Approve)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {approvals.map((inv) => (
            <div
              key={inv.userId}
              className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="font-semibold text-sm">{inv.displayName}</div>
                <div className="text-zinc-400">{inv.email}</div>
                <div className="text-zinc-500">Status: {inv.status}</div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setApproval(inv.userId, 'APPROVED')}
                  className="px-3 py-1.5 rounded-lg bg-white text-black font-semibold"
                >
                  Approve
                </button>
                <button
                  onClick={() => setApproval(inv.userId, 'REJECTED')}
                  className="px-3 py-1.5 rounded-lg border border-zinc-700 text-zinc-300"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
