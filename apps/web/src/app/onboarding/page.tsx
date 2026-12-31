'use client';

import { useState } from 'react';
import Link from 'next/link';
import { evaluatePasswordStrength, isBusinessEmail } from '@loopfi/sdui-schema';

type Step = 'role' | 'gate' | 'blocked' | 'consent' | 'setup' | 'bio' | 'done';

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>('role');
  const [role, setRole] = useState<'INVESTOR' | 'FOUNDER'>('INVESTOR');
  const [secReviewed, setSecReviewed] = useState(false);
  const [consented, setConsented] = useState(false);
  const [password, setPassword] = useState('');
  const [bizEmail, setBizEmail] = useState('');
  const [postalCode, setPostalCode] = useState('30301');
  const [cityState, setCityState] = useState('');
  const [error, setError] = useState('');
  const [userId, setUserId] = useState('demo-user');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');

  const strength = evaluatePasswordStrength(password);

  async function lookupZip(code: string) {
    setPostalCode(code);
    if (code.length < 5) return;
    const res = await fetch(`/api/lookup/postal?code=${encodeURIComponent(code)}`);
    if (res.ok) {
      const data = await res.json();
      setCityState(`${data.city}, ${data.state} (${data.countryCode})`);
    } else {
      setCityState('Not found — enter City & State manually');
    }
  }

  async function submitRegister() {
    setError('');
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, firstName, lastName, username, email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error?.message || data.error || 'Registration failed.');
      return;
    }
    setUserId(data.user.id);
    setStep('bio');
  }

  async function submitOAuth(provider: 'google' | 'linkedin') {
    const res = await fetch('/api/auth/oauth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider,
        role,
        email: `demo.${provider}@loopfi.vc`,
        firstName: 'Demo',
        lastName: provider === 'google' ? 'Google' : 'LinkedIn'
      })
    });
    const data = await res.json();
    if (res.ok) {
      setUserId(data.user.id);
      setStep(role === 'INVESTOR' ? 'gate' : 'bio');
    }
  }

  return (
    <main className="max-w-lg mx-auto px-6 py-12 space-y-6">
      <header className="space-y-1 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
          LoopFI Onboarding • KYC Excluded
        </p>
        <h1 className="text-2xl font-bold text-slate-900">Get Started</h1>
      </header>

      {step === 'role' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
          <button
            onClick={() => { setRole('INVESTOR'); setStep('gate'); }}
            className="w-full py-3 rounded-xl bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep transition"
          >
            I am an Investor
          </button>
          <button
            onClick={() => { setRole('FOUNDER'); setStep('setup'); }}
            className="w-full py-3 rounded-xl border border-loopfi-border bg-loopfi-ice text-loopfi-navy font-semibold hover:border-loopfi-blue transition"
          >
            I am a Founder
          </button>
          <div className="pt-3 border-t border-loopfi-border grid grid-cols-2 gap-3 text-sm">
            <button onClick={() => submitOAuth('google')} className="py-2 rounded-lg border border-loopfi-border text-slate-700 font-medium hover:bg-loopfi-ice">
              Google OAuth
            </button>
            <button onClick={() => submitOAuth('linkedin')} className="py-2 rounded-lg border border-loopfi-border text-slate-700 font-medium hover:bg-loopfi-ice">
              LinkedIn OAuth
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Referral note: Please refer only Accredited Investors when inviting new investors.
          </p>
        </section>
      )}

      {step === 'gate' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Accredited Investor Qualification</h2>
          <p className="text-xs text-slate-500">Self-attestation required. Click ? to review SEC criteria.</p>
          <div className="flex gap-2">
            <button
              onClick={() => setStep('consent')}
              className="flex-1 py-3 rounded-xl bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep"
            >
              Accredited Investor
            </button>
            <button
              onClick={() => setSecReviewed(true)}
              className="px-4 rounded-xl border border-loopfi-border bg-loopfi-ice text-loopfi-deep font-bold hover:border-loopfi-blue"
              title="SEC Criteria"
            >
              ?
            </button>
          </div>
          <button
            onClick={() => setStep('blocked')}
            className="w-full py-3 rounded-xl border border-loopfi-border text-slate-700 font-semibold hover:bg-loopfi-ice"
          >
            Non-Accredited Investor
          </button>
          {secReviewed && (
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              SEC Criteria reviewed: $200k/$300k income, &gt;$1M net worth excl. primary residence, or Series 7/65/82 license.
            </p>
          )}
        </section>
      )}

      {step === 'blocked' && (
        <section className="rounded-2xl border border-amber-300 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-amber-800">Access Restricted</h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Sorry, according to SEC guidelines, investing in startups is risky and only accredited investors are allowed to invest in startups.
          </p>
          <button onClick={() => setStep('role')} className="px-4 py-2 rounded-lg border border-loopfi-border text-sm font-medium text-loopfi-deep hover:bg-loopfi-ice">
            Return to Start
          </button>
        </section>
      )}

      {step === 'consent' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
          <button onClick={() => setSecReviewed(true)} className="text-sm text-loopfi-blue font-medium underline text-left">
            1. Review SEC Accredited Investor Criteria (required to enable consent)
          </button>
          <label className={`flex items-start gap-2 text-sm text-slate-700 ${secReviewed ? 'cursor-pointer' : 'opacity-45'}`}>
            <input
              type="checkbox"
              disabled={!secReviewed}
              checked={consented}
              onChange={(e) => setConsented(e.target.checked)}
              className="mt-1 accent-[#1A82F7]"
            />
            <span>I have read and agree to the Privacy Policy and Terms of Use, including consent to electronic delivery.</span>
          </label>
          <button
            disabled={!consented}
            onClick={() => setStep('setup')}
            className="w-full py-3 rounded-xl bg-loopfi-blue text-white font-semibold disabled:opacity-40 hover:bg-loopfi-deep"
          >
            Continue to Account Setup →
          </button>
        </section>
      )}

      {step === 'setup' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-3 text-sm">
          <h2 className="text-lg font-semibold text-slate-900">Account Setup</h2>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
            <input placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          </div>
          <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          <input placeholder="Password (upper, number, symbol)" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2" />
          <p className={`text-xs font-medium ${strength.level === 'HIGH' ? 'text-emerald-600' : strength.level === 'MEDIUM' ? 'text-amber-600' : 'text-rose-600'}`}>
            Password strength: {strength.level}
          </p>
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button onClick={submitRegister} className="w-full py-3 rounded-xl bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep">
            Create Account (Skip KYC) →
          </button>
        </section>
      )}

      {step === 'bio' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-3 text-sm">
          <h2 className="text-lg font-semibold text-slate-900">Profile & Business Bio</h2>
          <input
            placeholder="Business Email (no Gmail/Yahoo)"
            value={bizEmail}
            onChange={(e) => setBizEmail(e.target.value)}
            className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
          />
          {bizEmail && (
            <p className={`text-xs font-medium ${isBusinessEmail(bizEmail) ? 'text-emerald-600' : 'text-rose-600'}`}>
              {isBusinessEmail(bizEmail) ? 'Valid business email domain.' : 'Business email only (free domains rejected).'}
            </p>
          )}
          <div className="flex items-center gap-3">
            <input
              placeholder="Zip / Pin Code"
              value={postalCode}
              onChange={(e) => lookupZip(e.target.value)}
              className="w-36 rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
            />
            <span className="text-xs text-slate-600">{cityState || 'Try 30301 or 10001'}</span>
          </div>
          <button onClick={() => setStep('done')} className="w-full py-3 rounded-xl bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep">
            Complete Onboarding →
          </button>
        </section>
      )}

      {step === 'done' && (
        <section className="rounded-2xl border border-emerald-300 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-emerald-700">Onboarding Complete</h2>
          <p className="text-sm text-slate-600">
            Account <code className="bg-loopfi-ice px-1.5 py-0.5 rounded">{userId}</code> ready with KYC skipped (<code>ENABLE_KYC=false</code>).
          </p>
          <Link href="/deals" className="inline-block px-5 py-2.5 rounded-full bg-loopfi-blue text-white text-sm font-semibold hover:bg-loopfi-deep">
            Browse Live Deals →
          </Link>
        </section>
      )}
    </main>
  );
}
