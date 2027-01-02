'use client';

import { useState } from 'react';
import Link from 'next/link';
import { UsernameInput } from '@/components/UsernameInput';
import { ReferralCard } from '@/components/ReferralCard';

const INDUSTRIES = ['HealthTech', 'Enterprise SaaS', 'ClimateTech', 'AI/ML', 'DigitalHealth', 'Medical Devices', 'Pharma'];
const SECTORS = ['AI / Analytics', 'Drugs', 'Hearing Aids', 'AR / VR', 'FinTech', 'Other'];

/**
 * Full Founder Introduction / Bio Setup (Requirements Section 1.3.3).
 * KYC Compliance (1.3.2) is intentionally skipped.
 */
export default function FounderProfilePage() {
  const [saved, setSaved] = useState(false);
  const [username, setUsername] = useState('founder');
  const [sector, setSector] = useState('AI / Analytics');
  const [customSector, setCustomSector] = useState('');
  const [subSector, setSubSector] = useState('');
  const [cofounders, setCofounders] = useState<Array<{ name: string; role: string; linkedin: string }>>([
    { name: '', role: 'CTO', linkedin: '' }
  ]);

  function addCofounder() {
    setCofounders((prev) => [...prev, { name: '', role: '', linkedin: '' }]);
  }

  return (
    <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-loopfi-border pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            Founder Profile Setup
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Founder &amp; Startup Profile</h1>
        </div>
        <Link href="/founder" className="text-xs font-semibold text-loopfi-blue hover:underline">
          ← Back to Founder Hub
        </Link>
      </header>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          // Link Founder profile to the current signed-in account (unlocks Founder & Pricing)
          await fetch('/api/profile/link-founder', { method: 'POST' }).catch(() => {});
          setSaved(true);
        }}
        className="space-y-6 text-xs"
      >
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">1. Founder Individual Details</h2>
          <UsernameInput
            value={username}
            onChange={setUsername}
            excludeUserId="demo-founder-1"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="First Name *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Last Name *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required type="email" placeholder="Email *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Phone Number *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Address Line 1 *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input placeholder="Address Line 2 (optional)" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="City *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="State *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Country *" defaultValue="United States" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Zip / Pin Code *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="LinkedIn URL *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Website URL *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input type="date" placeholder="Date of Birth (optional)" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input type="file" accept="image/*" className="self-center text-slate-600" />
          </div>
        </section>

        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">2. Co-Founder Details</h2>
            <button type="button" onClick={addCofounder} className="px-3 py-1 rounded-full bg-loopfi-ice text-loopfi-deep font-semibold border border-loopfi-border hover:border-loopfi-blue">
              + Add Co-Founder
            </button>
          </div>
          {cofounders.map((cf, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input placeholder="Name" value={cf.name} onChange={(e) => setCofounders((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
              <input placeholder="Role" value={cf.role} onChange={(e) => setCofounders((p) => p.map((x, i) => (i === idx ? { ...x, role: e.target.value } : x)))} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
              <input placeholder="LinkedIn URL" value={cf.linkedin} onChange={(e) => setCofounders((p) => p.map((x, i) => (i === idx ? { ...x, linkedin: e.target.value } : x)))} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">3. Startup Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="Startup Name *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required type="date" placeholder="Incorporation Date *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <textarea required rows={3} placeholder="Startup Info / Business Description *" className="sm:col-span-2 rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required type="email" placeholder="Startup Email *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Startup Phone *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <select className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2">
              <option>B2B</option>
              <option>B2C</option>
              <option>B2B2C</option>
            </select>
            <select className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2">
              <option>Ideation</option>
              <option>MVP Ready</option>
              <option>Steady Revenues</option>
            </select>
            <select className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2">
              {INDUSTRIES.map((ind) => (
                <option key={ind}>{ind}</option>
              ))}
            </select>
            <select value={sector} onChange={(e) => setSector(e.target.value)} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2">
              {SECTORS.map((sec) => (
                <option key={sec}>{sec}</option>
              ))}
            </select>
            {sector === 'Other' && (
              <input placeholder="Custom Sector *" value={customSector} onChange={(e) => setCustomSector(e.target.value)} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            )}
            <input placeholder="Sub-Sector * (or enter custom)" value={subSector} onChange={(e) => setSubSector(e.target.value)} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Startup LinkedIn *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Startup Website *" className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          </div>
        </section>

        {saved && (
          <p className="text-xs text-emerald-700 font-semibold">
            Founder &amp; Startup profile saved! View your{' '}
            <Link href="/founder" className="underline">
              Founder Hub →
            </Link>
          </p>
        )}

        <button type="submit" className="px-6 py-3 rounded-full bg-loopfi-blue text-white text-sm font-semibold hover:bg-loopfi-deep">
          Save Founder Profile
        </button>
      </form>

      <ReferralCard />
    </main>
  );
}
