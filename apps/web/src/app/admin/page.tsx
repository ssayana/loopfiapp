'use client';

import { useEffect, useState } from 'react';
import type {
  AdminInvestorApproval,
  MasterCountry,
  PaymentProviderType
} from '@loopfi/shared-types';
import type { CopilotCard } from '@loopfi/sdui-schema';

export default function AdminConsolePage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [sessionRoles, setSessionRoles] = useState<string[]>([]);
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [leadCarry, setLeadCarry] = useState(2);
  const [exitCarry, setExitCarry] = useState(12);
  const [premiumPrice, setPremiumPrice] = useState(19.99);
  const [blastDelayDays, setBlastDelayDays] = useState(1);
  const [provider, setProvider] = useState<PaymentProviderType>('PAYVELA');
  const [newDealName, setNewDealName] = useState('');
  const [newDealSector, setNewDealSector] = useState('HealthTech');
  const [newDealAsk, setNewDealAsk] = useState(500000);
  const [newDealClose, setNewDealClose] = useState('2027-06-30');
  const [newDealLead, setNewDealLead] = useState('LoopFI Syndicate');
  const [newDealDesc, setNewDealDesc] = useState('');
  const [createdBannerUrl, setCreatedBannerUrl] = useState('');
  const [createdDealMsg, setCreatedDealMsg] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [earlySent, setEarlySent] = useState(false);
  const [generalSent, setGeneralSent] = useState(false);
  const [blastMsg, setBlastMsg] = useState('');
  const [countryQuery, setCountryQuery] = useState('');
  const [countries, setCountries] = useState<MasterCountry[]>([]);
  const [approvals, setApprovals] = useState<AdminInvestorApproval[]>([]);
  const [copilotTier, setCopilotTier] = useState<'BASIC' | 'PREMIUM'>('BASIC');
  const [copilotCard, setCopilotCard] = useState<CopilotCard | null>(null);
  const [copilotUpsell, setCopilotUpsell] = useState<CopilotCard | null>(null);
  const [updateCadence, setUpdateCadence] = useState<'QUARTERLY' | 'ON_DEMAND'>('QUARTERLY');
  const [updateAudience, setUpdateAudience] = useState<
    'COMMITTED_GROUP' | 'SPECIFIC_INVESTOR' | 'INVESTOR_GROUP'
  >('COMMITTED_GROUP');
  const [targetLabel, setTargetLabel] = useState('');

  async function checkSession() {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      const data = await res.json();
      setIsAuthorized(Boolean(data.isAdminEligible));
      setSessionRoles(data.user?.roles ?? []);
    } catch {
      setIsAuthorized(false);
    } finally {
      setAuthChecked(true);
    }
  }

  async function handleAdminSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: loginId, password: loginPassword })
    });
    const data = await res.json();
    if (!res.ok) {
      setLoginError(data.error ?? 'Invalid credentials.');
      return;
    }
    if (!data.isAdminEligible) {
      setLoginError('Signed in, but this account does not have Founder / Admin privileges.');
      setSessionRoles(data.user?.roles ?? []);
      return;
    }
    setIsAuthorized(true);
    setSessionRoles(data.user?.roles ?? []);
  }

  async function runCopilot(intent: 'compare_deals' | 'draft_founder_update') {
    const res = await fetch('/api/copilot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intent, tier: copilotTier })
    });
    const data = await res.json();
    setCopilotCard(data.card ?? null);
    setCopilotUpsell(data.upsell ?? null);
  }

  useEffect(() => {
    checkSession();
  }, []);

  useEffect(() => {
    if (!isAuthorized) return;
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        setLeadCarry(d.defaultLeadCarryPct);
        setExitCarry(d.defaultExitCarryPct);
        setPremiumPrice(d.premiumMonthlyPriceUsd);
        setBlastDelayDays(d.generalBlastDelayDays ?? 1);
        setProvider(d.primaryPaymentProvider);
      })
      .catch(() => {});

    fetch('/api/admin/approvals')
      .then((r) => (r.ok ? r.json() : { approvals: [] }))
      .then((d) => setApprovals(d.approvals ?? []))
      .catch(() => {});
  }, [isAuthorized]);

  useEffect(() => {
    if (!isAuthorized) return;
    const params = new URLSearchParams();
    if (countryQuery) params.set('q', countryQuery);
    fetch(`/api/admin/masters/countries?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setCountries(d.countries ?? []))
      .catch(() => {});
  }, [countryQuery, isAuthorized]);

  async function toggleCountry(code: string, isActive: boolean) {
    const res = await fetch('/api/admin/masters/countries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, isActive })
    });
    if (res.ok) {
      setCountries((prev) => prev.map((c) => (c.code === code ? { ...c, isActive } : c)));
    }
  }

  async function setApproval(userId: string, status: 'APPROVED' | 'REJECTED') {
    const res = await fetch('/api/admin/approvals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, status })
    });
    if (res.ok) {
      setApprovals((prev) => prev.map((a) => (a.userId === userId ? { ...a, status } : a)));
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
        generalBlastDelayDays: Number(blastDelayDays),
        primaryPaymentProvider: provider
      })
    });
    if (res.ok) setSavedMsg('Settings saved live.');
  }

  async function createNewDeal(e: React.FormEvent) {
    e.preventDefault();
    setCreatedDealMsg('');
    const res = await fetch('/api/deals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        startupName: newDealName,
        yearStarted: 2026,
        sector: newDealSector,
        shortDescription: newDealDesc,
        askUsd: Number(newDealAsk),
        roundCategory: 'Seed',
        instrument: 'SAFE',
        plannedCloseDate: newDealClose,
        leadInvestorName: newDealLead,
        leadThesisMemo: 'Curated LoopFI opportunity with strong founder execution.'
      })
    });
    const data = await res.json();
    if (res.ok) {
      setCreatedBannerUrl(data.bannerUrl);
      setCreatedDealMsg(
        `Published "${data.deal.startupName}"! Priority Early Access sent; General Release scheduled in ${data.dealBlast.delayDays} day(s). Group chat room "${data.chatRoomId}" created.`
      );
      setNewDealName('');
      setNewDealDesc('');
    } else {
      setCreatedDealMsg(data.error?.message || 'Please enter a name and 10+ char description.');
    }
  }

  async function sendBlast(tierBatch: 1 | 2) {
    const res = await fetch('/api/email-blasts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealId: 'aura-health', wave: tierBatch })
    });
    const data = await res.json();
    if (res.ok) {
      if (tierBatch === 1) setEarlySent(true);
      else setGeneralSent(true);
      const label = tierBatch === 1 ? 'Early Access' : 'General Release';
      setBlastMsg(
        `${label} sent to ${data.recipientCount} investors (${data.skippedDuplicates} duplicates skipped).`
      );
    }
  }

  if (!authChecked) {
    return (
      <main className="max-w-md mx-auto px-6 py-16 text-center text-sm text-slate-500">
        Checking super-user permissions...
      </main>
    );
  }

  if (!isAuthorized) {
    return (
      <main className="max-w-md mx-auto px-6 py-14 space-y-5">
        <div className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
              Restricted Access
            </p>
            <h1 className="text-xl font-bold text-slate-900">
              Super-User / Founder Access Required
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Admin Console &amp; Copilot are enabled only for{' '}
              <strong>FOUNDER</strong>, <strong>COMPANY_OWNER</strong>, and{' '}
              <strong>ADMIN</strong> accounts.
            </p>
          </div>
          <form onSubmit={handleAdminSignIn} className="space-y-3 text-sm">
            <input
              type="text"
              required
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="founder@loopfi.vc"
              className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
            />
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
            />
            {loginError && <p className="text-xs text-rose-600 font-medium">{loginError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep"
            >
              Sign In as Super User →
            </button>
          </form>
          <div className="rounded-xl bg-loopfi-ice border border-loopfi-border p-3 text-xs text-slate-600 space-y-1">
            <div>
              <strong>Super User / Owner:</strong> <code>owner@loopfi.vc</code> /{' '}
              <code>LoopFI@2026!</code>
            </div>
            <div>
              <strong>Admin:</strong> <code>admin@loopfi.vc</code> / <code>LoopFI@2026!</code>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <header className="border-b border-loopfi-border pb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            LoopFI Innovation Lab Inc / Admin Console
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Platform Settings, Blasts & Masters</h1>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {sessionRoles.map((r) => (
            <span
              key={r}
              className="px-2.5 py-1 rounded-full bg-loopfi-ice border border-loopfi-border font-semibold text-loopfi-navy"
            >
              {r}
            </span>
          ))}
        </div>
      </header>

      <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Configurable Carry, Pricing & Payments</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <label className="space-y-1">
            <span className="text-slate-600 text-xs font-medium">Lead Carry (%)</span>
            <input type="number" step="0.5" value={leadCarry} onChange={(e) => setLeadCarry(Number(e.target.value))} className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          </label>
          <label className="space-y-1">
            <span className="text-slate-600 text-xs font-medium">Exit Profit Carry (%)</span>
            <input type="number" step="0.5" value={exitCarry} onChange={(e) => setExitCarry(Number(e.target.value))} className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          </label>
          <label className="space-y-1">
            <span className="text-slate-600 text-xs font-medium">Premium Price ($/mo)</span>
            <input type="number" step="0.01" value={premiumPrice} onChange={(e) => setPremiumPrice(Number(e.target.value))} className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          </label>
          <label className="space-y-1">
            <span className="text-slate-600 text-xs font-medium">General Blast Delay (Days)</span>
            <input type="number" min="0" max="30" value={blastDelayDays} onChange={(e) => setBlastDelayDays(Number(e.target.value))} className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          </label>
          <label className="space-y-1">
            <span className="text-slate-600 text-xs font-medium">Payment Provider</span>
            <select value={provider} onChange={(e) => setProvider(e.target.value as PaymentProviderType)} className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2">
              <option value="PAYVELA">PayVela (Primary)</option>
              <option value="STRIPE">Stripe (Fallback)</option>
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button onClick={saveSettings} className="px-5 py-2 rounded-full bg-loopfi-blue text-white text-sm font-semibold hover:bg-loopfi-deep">
            Save Settings
          </button>
          <span className="text-xs text-slate-600">
            Annual Premium: <strong>${(premiumPrice * 10).toFixed(2)}/yr</strong> (2 months free)
          </span>
          {savedMsg && <span className="text-xs text-emerald-700 font-semibold">{savedMsg}</span>}
        </div>
      </section>

      <section className="rounded-2xl border border-loopfi-blue/40 bg-white p-6 shadow-sm space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            Publish &amp; Auto-Generate Summary Banner
          </p>
          <h2 className="text-lg font-bold text-slate-900">Create New Deal</h2>
        </div>
        <form onSubmit={createNewDeal} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <input required placeholder="Startup Name *" value={newDealName} onChange={(e) => setNewDealName(e.target.value)} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          <select value={newDealSector} onChange={(e) => setNewDealSector(e.target.value)} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2">
            <option>HealthTech</option>
            <option>Enterprise SaaS</option>
            <option>ClimateTech</option>
            <option>AI/ML</option>
            <option>Advanced Robotics</option>
          </select>
          <input required type="number" placeholder="Ask ($)" value={newDealAsk} onChange={(e) => setNewDealAsk(Number(e.target.value))} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          <input required placeholder="Lead Investor *" value={newDealLead} onChange={(e) => setNewDealLead(e.target.value)} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          <input required type="date" value={newDealClose} onChange={(e) => setNewDealClose(e.target.value)} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          <button type="submit" className="rounded-full bg-loopfi-blue text-white font-semibold py-2 px-4 hover:bg-loopfi-deep">
            Post Deal &amp; Generate Banner
          </button>
          <textarea required rows={2} placeholder="Catchy 1–2 line summary for investors *" value={newDealDesc} onChange={(e) => setNewDealDesc(e.target.value)} className="sm:col-span-2 lg:col-span-3 rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
        </form>
        {createdDealMsg && <p className="text-xs text-emerald-700 font-semibold">{createdDealMsg}</p>}
        {createdBannerUrl && (
          <div className="rounded-2xl overflow-hidden border border-loopfi-border shadow-sm">
            <img src={createdBannerUrl} alt="Generated Deal Summary Banner" className="w-full h-auto block" />
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Deal Blasts</h2>
          <span className="text-xs text-slate-500">Zoho Workplace SMTP / AWS SES</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-loopfi-border bg-loopfi-ice space-y-3">
            <h3 className="font-bold text-sm text-slate-900">Priority Early Access</h3>
            <p className="text-xs text-slate-600">Premium subscribers + Existing portfolio investors (42 recipients).</p>
            <button onClick={() => sendBlast(1)} disabled={earlySent} className="px-4 py-2 rounded-full bg-loopfi-blue text-white text-xs font-semibold disabled:opacity-40 hover:bg-loopfi-deep">
              {earlySent ? 'Early Access Sent' : 'Send Early Access'}
            </button>
          </div>
          <div className="p-4 rounded-xl border border-loopfi-border bg-loopfi-ice space-y-3">
            <h3 className="font-bold text-sm text-slate-900">General Release — New / Basic Investors</h3>
            <p className="text-xs text-slate-600">Remaining accredited investors with automatic duplicate exclusion.</p>
            <button onClick={() => sendBlast(2)} disabled={!earlySent || generalSent} className="px-4 py-2 rounded-full bg-loopfi-navy text-white text-xs font-semibold disabled:opacity-40 hover:bg-loopfi-deep">
              {generalSent ? 'General Release Sent' : 'Send General Release'}
            </button>
          </div>
        </div>
        {blastMsg && <p className="text-xs text-emerald-700 font-semibold">{blastMsg}</p>}
      </section>

      <section
        id="copilot"
        className="rounded-2xl border border-loopfi-blue/40 bg-white p-6 shadow-sm space-y-4 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
              LoopFI Copilot • Quarterly &amp; On-Demand
            </p>
            <h2 className="text-lg font-bold text-slate-900">Investor Updates</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Quarterly updates and on-demand updates for specific investors or groups of investors.
            </p>
          </div>
          <div className="flex gap-2 text-xs">
            <button
              onClick={() => setCopilotTier('BASIC')}
              className={`px-3.5 py-1.5 rounded-full font-semibold ${
                copilotTier === 'BASIC'
                  ? 'bg-loopfi-blue text-white'
                  : 'bg-loopfi-ice border border-loopfi-border text-slate-600'
              }`}
            >
              Preview Basic (Free)
            </button>
            <button
              onClick={() => setCopilotTier('PREMIUM')}
              className={`px-3.5 py-1.5 rounded-full font-semibold ${
                copilotTier === 'PREMIUM'
                  ? 'bg-loopfi-blue text-white'
                  : 'bg-loopfi-ice border border-loopfi-border text-slate-600'
              }`}
            >
              Preview Premium (${premiumPrice.toFixed(2)}/mo)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label className="space-y-1">
            <span className="text-slate-600 font-medium">Update Type</span>
            <select
              value={updateCadence}
              onChange={(e) => setUpdateCadence(e.target.value as 'QUARTERLY' | 'ON_DEMAND')}
              className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
            >
              <option value="QUARTERLY">Quarterly Update</option>
              <option value="ON_DEMAND">On-Demand Update</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-600 font-medium">Audience</span>
            <select
              value={updateAudience}
              onChange={(e) =>
                setUpdateAudience(
                  e.target.value as 'COMMITTED_GROUP' | 'SPECIFIC_INVESTOR' | 'INVESTOR_GROUP'
                )
              }
              className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
            >
              <option value="COMMITTED_GROUP">Committed &amp; Existing Investors</option>
              <option value="SPECIFIC_INVESTOR">Specific Investor</option>
              <option value="INVESTOR_GROUP">Group of Investors</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-600 font-medium">
              {updateAudience === 'SPECIFIC_INVESTOR'
                ? 'Investor Name or Email'
                : updateAudience === 'INVESTOR_GROUP'
                  ? 'Group Name'
                  : 'Filter (optional)'}
            </span>
            <input
              value={targetLabel}
              onChange={(e) => setTargetLabel(e.target.value)}
              placeholder={
                updateAudience === 'SPECIFIC_INVESTOR'
                  ? 'e.g., priya@example.com'
                  : updateAudience === 'INVESTOR_GROUP'
                    ? 'e.g., HealthTech Syndicate'
                    : 'All committed investors'
              }
              className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          <button
            onClick={() => runCopilot('draft_founder_update')}
            className="px-5 py-2 rounded-full bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep"
          >
            Draft {updateCadence === 'QUARTERLY' ? 'Quarterly' : 'On-Demand'} Update
          </button>
          <button
            onClick={() => runCopilot('compare_deals')}
            className="px-5 py-2 rounded-full bg-white border border-loopfi-border text-loopfi-deep font-semibold hover:border-loopfi-blue"
          >
            Compare Live Deals
          </button>
        </div>

        {copilotCard?.kind === 'deal_comparison' && (
          <div className="rounded-xl border border-loopfi-border bg-loopfi-ice p-4 overflow-x-auto space-y-2">
            <h3 className="text-sm font-bold text-slate-900">
              {copilotCard.title} ({copilotCard.tierEnforced})
            </h3>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-loopfi-border text-slate-500">
                  <th className="py-2 pr-3">Startup</th>
                  <th className="py-2 pr-3">Sector</th>
                  <th className="py-2 pr-3">Ask</th>
                  <th className="py-2 pr-3">Funded</th>
                  <th className="py-2">DD Score</th>
                </tr>
              </thead>
              <tbody>
                {copilotCard.rows.map((r) => (
                  <tr key={r.dealId} className="border-b border-white/70">
                    <td className="py-2 pr-3 font-semibold text-slate-900">{r.startupName}</td>
                    <td className="py-2 pr-3 text-slate-600">{r.sector}</td>
                    <td className="py-2 pr-3">${(r.askUsd / 1000).toFixed(0)}k</td>
                    <td className="py-2 pr-3 text-loopfi-blue font-semibold">{r.fundedPct}%</td>
                    <td className="py-2">{r.ddScore ?? 'Locked'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {copilotCard?.kind === 'founder_update_draft' && (
          <div className="rounded-xl border border-loopfi-border bg-loopfi-ice p-4 space-y-1.5 text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              {updateCadence === 'QUARTERLY' ? 'Quarterly' : 'On-Demand'} Investor Update Draft
            </h3>
            <p className="text-slate-500">Subject: {copilotCard.subject}</p>
            <p className="text-slate-700 leading-relaxed">{copilotCard.body}</p>
            <p className="text-emerald-700 font-semibold">
              Audience:{' '}
              {updateAudience === 'SPECIFIC_INVESTOR'
                ? targetLabel || 'Specific investor'
                : updateAudience === 'INVESTOR_GROUP'
                  ? targetLabel || 'Selected investor group'
                  : copilotCard.audienceLabel}
            </p>
          </div>
        )}

        {copilotUpsell?.kind === 'tier_upsell' && (
          <div className="rounded-xl border border-loopfi-blue/30 bg-white p-4 space-y-1 text-xs">
            <h4 className="font-bold text-loopfi-navy">{copilotUpsell.title}</h4>
            <p className="text-slate-600">{copilotUpsell.message}</p>
            <p className="text-loopfi-blue font-semibold">
              ${copilotUpsell.monthlyPriceUsd.toFixed(2)}/mo or ${copilotUpsell.annualPriceUsd.toFixed(2)}/yr (2 months free)
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-loopfi-blue">Masters - Countries (Alphabetical)</p>
            <h2 className="text-lg font-bold text-slate-900">Master Data Management</h2>
          </div>
          <input value={countryQuery} onChange={(e) => setCountryQuery(e.target.value)} placeholder="Search country..." className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-1.5 text-xs w-56" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-loopfi-border text-slate-500">
                <th className="py-2 pr-3"><input type="checkbox" className="accent-[#1A82F7]" /> Select All</th>
                <th className="py-2 pr-3">Country</th>
                <th className="py-2 pr-3">Code</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {countries.map((c) => (
                <tr key={c.code} className="border-b border-loopfi-ice">
                  <td className="py-2 pr-3"><input type="checkbox" className="accent-[#1A82F7]" /></td>
                  <td className="py-2 pr-3 font-semibold text-slate-900">{c.name}</td>
                  <td className="py-2 pr-3 text-slate-500">{c.code}</td>
                  <td className="py-2 pr-3">
                    <span className={`font-semibold ${c.isActive ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-2">
                    <button onClick={() => toggleCountry(c.code, !c.isActive)} className="text-loopfi-blue font-medium hover:underline">
                      {c.isActive ? 'Make Inactive' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Investor Approval Queue (Select → View → Approve)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {approvals.map((inv) => (
            <div key={inv.userId} className="p-4 rounded-xl border border-loopfi-border bg-loopfi-ice flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-sm text-slate-900">{inv.displayName}</div>
                <div className="text-slate-600">{inv.email}</div>
                <div className="text-slate-500">Status: <strong>{inv.status}</strong></div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setApproval(inv.userId, 'APPROVED')} className="px-3.5 py-1.5 rounded-full bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep">
                  Approve
                </button>
                <button onClick={() => setApproval(inv.userId, 'REJECTED')} className="px-3.5 py-1.5 rounded-full bg-white border border-loopfi-border text-slate-700 font-semibold hover:border-rose-400">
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
