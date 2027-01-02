'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { FounderDiscoveredInvestor } from '@loopfi/shared-types';

export default function FounderPage() {
  const [checked, setChecked] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [query, setQuery] = useState('');
  const [investors, setInvestors] = useState<FounderDiscoveredInvestor[]>([]);
  const [targets, setTargets] = useState<string[]>(['disc-1']);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setAllowed(Boolean(d.canAccessFounderSection)))
      .catch(() => setAllowed(false))
      .finally(() => setChecked(true));
  }, []);

  useEffect(() => {
    if (!allowed) return;
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    fetch(`/api/founder/investors?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setInvestors(d.investors ?? []))
      .catch(() => {});
  }, [query, allowed]);

  function toggleTarget(id: string) {
    setTargets((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  if (!checked) {
    return (
      <main className="max-w-lg mx-auto px-6 py-16 text-center text-sm text-slate-500">
        Checking Founder access...
      </main>
    );
  }

  if (!allowed) {
    return (
      <main className="max-w-lg mx-auto px-6 py-14">
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            Founder Profile Required
          </p>
          <h1 className="text-xl font-bold text-slate-900">Founder Section Locked</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Investors can only access the <strong>Founder</strong> and <strong>Pricing</strong>{' '}
            sections after setting up and linking a Founder profile.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link
              href="/profile/founder"
              className="px-5 py-2.5 rounded-full bg-loopfi-blue text-white text-xs font-semibold hover:bg-loopfi-deep"
            >
              Link &amp; Setup Founder Profile →
            </Link>
            <Link
              href="/investor"
              className="px-5 py-2.5 rounded-full border border-loopfi-border text-xs font-semibold text-slate-700 hover:bg-loopfi-ice"
            >
              Back to Investor Dashboard
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <header className="border-b border-loopfi-border pb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">LoopFI Founder Hub</p>
          <h1 className="text-2xl font-bold text-slate-900">Fundraising Dashboard & Investor Discovery</h1>
        </div>
        <Link
          href="/profile/founder"
          className="px-4 py-2 rounded-full bg-loopfi-blue text-white text-xs font-semibold hover:bg-loopfi-deep"
        >
          Setup Founder Profile
        </Link>
      </header>

      <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-4">
        <div className="flex justify-between text-sm font-semibold text-slate-900">
          <span>Goal: $1,000,000 Raise</span>
          <span className="text-loopfi-blue">50% Raised</span>
        </div>
        <div className="h-2.5 rounded-full bg-loopfi-ice overflow-hidden">
          <div className="h-full bg-loopfi-blue w-1/2" />
        </div>
        <div className="grid grid-cols-3 gap-4 text-center text-xs pt-1">
          <div className="p-3 rounded-xl bg-loopfi-ice border border-loopfi-border">
            <div className="text-xl font-bold text-slate-900">64</div>
            <div className="text-slate-600">Attended Pitch</div>
          </div>
          <div className="p-3 rounded-xl bg-loopfi-ice border border-loopfi-border">
            <div className="text-xl font-bold text-loopfi-blue">31</div>
            <div className="text-slate-600">Liked</div>
          </div>
          <div className="p-3 rounded-xl bg-loopfi-ice border border-loopfi-border">
            <div className="text-xl font-bold text-emerald-600">20</div>
            <div className="text-slate-600">Committed</div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-loopfi-border bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-sm text-slate-900">Investor Discovery (PII Masked)</h2>
            <p className="text-xs text-slate-500">
              Full address, email, and phone number are never shown to founders.
            </p>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search industry, city, profession..."
            className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2 text-xs w-64"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {investors.map((inv) => {
            const saved = targets.includes(inv.userId);
            return (
              <div
                key={inv.userId}
                className="p-4 rounded-xl border border-loopfi-border bg-loopfi-ice flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold text-slate-900">{inv.displayName}</div>
                  <div className="text-slate-600">{inv.city} • {inv.profession}</div>
                  <div className="text-loopfi-navy font-medium">Focus: {inv.focusAreas.join(', ')}</div>
                  <div className="text-slate-500">{inv.experienceLevel}</div>
                </div>
                <button
                  onClick={() => toggleTarget(inv.userId)}
                  className={`px-3 py-1.5 rounded-full font-semibold ${saved ? 'bg-loopfi-blue text-white' : 'bg-white border border-loopfi-border text-slate-600 hover:border-loopfi-blue'}`}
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
