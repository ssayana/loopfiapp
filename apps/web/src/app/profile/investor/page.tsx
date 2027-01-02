'use client';

import { useState } from 'react';
import Link from 'next/link';
import { isBusinessEmail } from '@loopfi/sdui-schema';
import { UsernameInput } from '@/components/UsernameInput';
import { ReferralCard } from '@/components/ReferralCard';

/**
 * Full Investor Introduction / Bio Setup (Requirements Section 1.2.3).
 * KYC Compliance (1.2.2) is intentionally skipped.
 */
export default function InvestorProfilePage() {
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    username: 'investor',
    firstName: 'Demo',
    lastName: 'Investor',
    email: 'investor@loopfi.vc',
    phone: '+1 469-328-1663',
    profession: 'Angel Investor',
    line1: '',
    line2: '',
    line3: '',
    line4: '',
    city: '',
    state: '',
    country: 'US',
    postalCode: '',
    linkedIn: '',
    website: '',
    dob: '',
    companyName: '',
    businessEmail: '',
    businessPhone: '',
    bizLine1: '',
    bizLine2: '',
    bizLine3: '',
    bizLine4: '',
    bizCity: '',
    bizState: '',
    bizCountry: 'US',
    bizPostalCode: '',
    bizLinkedIn: '',
    bizWebsite: '',
    briefIntro: '',
    expertise: 'AI, Analytics, HealthTech',
    helpAreas: 'Strategy, Fundraising, Product',
    openForMentoring: true,
    profileVisibility: 'FULL' as 'FULL' | 'NAME_ONLY'
  });

  async function lookupZip(code: string) {
    setForm((p) => ({ ...p, postalCode: code }));
    if (code.length < 5) return;
    const res = await fetch(`/api/lookup/postal?code=${encodeURIComponent(code)}`);
    if (res.ok) {
      const d = await res.json();
      setForm((p) => ({ ...p, city: d.city, state: d.state, country: d.countryCode }));
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaved(false);
    if (!isBusinessEmail(form.businessEmail)) {
      setError('Business Email must be a company email (no Gmail/Yahoo/Outlook).');
      return;
    }
    const res = await fetch('/api/onboarding/bio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'demo-investor-1',
        dateOfBirth: form.dob || undefined,
        professions: form.profession.split(',').map((s) => s.trim()).filter(Boolean),
        companyName: form.companyName,
        businessEmail: form.businessEmail,
        addressLine1: form.line1,
        addressLine2: form.line2 || undefined,
        addressLine3: form.line3 || undefined,
        addressLine4: form.line4 || undefined,
        city: form.city,
        state: form.state,
        countryCode: form.country.slice(0, 2).toUpperCase(),
        postalCode: form.postalCode,
        briefIntro: form.briefIntro,
        expertiseTags: form.expertise.split(',').map((s) => s.trim()).filter(Boolean),
        openForMentoring: form.openForMentoring,
        profileVisibility: form.profileVisibility
      })
    });
    if (!res.ok) {
      setError('Please complete all required fields (including 10+ char Brief Intro).');
      return;
    }
    setSaved(true);
  }

  return (
    <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-loopfi-border pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            Investor Profile Setup
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Investor Introduction &amp; Bio</h1>
        </div>
        <Link href="/investor" className="text-xs font-semibold text-loopfi-blue hover:underline">
          ← Back to Investor Dashboard
        </Link>
      </header>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">1. Individual Details</h2>
          <div className="sm:col-span-2">
            <UsernameInput
              value={form.username}
              onChange={(val) => setForm({ ...form, username: val })}
              excludeUserId="demo-investor-1"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="First Name *" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Last Name *" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required type="email" placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input placeholder="Profession(s) (comma-separated, optional)" value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input type="date" placeholder="Date of Birth (optional)" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Address Line 1 *" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input placeholder="Address Line 2 (optional)" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input placeholder="Address Line 3 (optional)" value={form.line3} onChange={(e) => setForm({ ...form, line3: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input placeholder="Address Line 4 (optional)" value={form.line4} onChange={(e) => setForm({ ...form, line4: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Zip / Pin Code * (try 30301)" value={form.postalCode} onChange={(e) => lookupZip(e.target.value)} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="City *" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="State *" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Country Code *" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input placeholder="LinkedIn URL (optional)" value={form.linkedIn} onChange={(e) => setForm({ ...form, linkedIn: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input placeholder="Website (optional)" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          </div>
          <label className="block space-y-1">
            <span className="text-slate-600 font-medium">Upload / Click a Photo *</span>
            <input type="file" accept="image/*" className="block text-xs text-slate-600" />
          </label>
        </section>

        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">2. Business / Company Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="Business / Company Name *" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required type="email" placeholder="Business Email *" value={form.businessEmail} onChange={(e) => setForm({ ...form, businessEmail: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Business Phone *" value={form.businessPhone} onChange={(e) => setForm({ ...form, businessPhone: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Business Address Line 1 *" value={form.bizLine1} onChange={(e) => setForm({ ...form, bizLine1: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input placeholder="LinkedIn URL *" value={form.bizLinkedIn} onChange={(e) => setForm({ ...form, bizLinkedIn: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input placeholder="Website URL *" value={form.bizWebsite} onChange={(e) => setForm({ ...form, bizWebsite: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          </div>
        </section>

        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">3. Bio, Expertise &amp; Visibility Consent</h2>
          <label className="block space-y-1">
            <span className="text-slate-600 font-medium">
              Brief Intro * ({form.briefIntro.length}/1500 chars)
            </span>
            <textarea
              required
              maxLength={1500}
              rows={3}
              placeholder="e.g., Angel investor with 15+ years experience in private equity..."
              value={form.briefIntro}
              onChange={(e) => setForm({ ...form, briefIntro: e.target.value })}
              className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="Areas of Expertise *" value={form.expertise} onChange={(e) => setForm({ ...form, expertise: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input required placeholder="Areas you can help Founders *" value={form.helpAreas} onChange={(e) => setForm({ ...form, helpAreas: e.target.value })} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          </div>
          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.openForMentoring}
                onChange={(e) => setForm({ ...form, openForMentoring: e.target.checked })}
                className="accent-[#1A82F7]"
              />
              Open for Mentoring (Yes / No)
            </label>
            <label className="flex items-center gap-2 font-medium text-slate-700">
              <select
                value={form.profileVisibility}
                onChange={(e) => setForm({ ...form, profileVisibility: e.target.value as 'FULL' | 'NAME_ONLY' })}
                className="rounded-lg bg-loopfi-ice border border-loopfi-border px-2.5 py-1"
              >
                <option value="FULL">Show full profile on deals</option>
                <option value="NAME_ONLY">Show name only (hide profile)</option>
              </select>
            </label>
          </div>
        </section>

        {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}
        {saved && (
          <p className="text-xs text-emerald-700 font-semibold">
            Investor profile saved! Head to your{' '}
            <Link href="/investor" className="underline">
              Investor Dashboard →
            </Link>
          </p>
        )}

        <button
          type="submit"
          className="px-6 py-3 rounded-full bg-loopfi-blue text-white text-sm font-semibold hover:bg-loopfi-deep"
        >
          Save Investor Profile
        </button>
      </form>

      <ReferralCard />
    </main>
  );
}
