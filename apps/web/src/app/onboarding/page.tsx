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
      <header className="space-y-1">
        <p className="text-xs text-zinc-400">LoopFI Phase 1 Onboarding • KYC Excluded</p>
        <h1 className="text-2xl font-semibold">Get Started</h1>
      </header>

      {step === 'role' && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
          <button
            onClick={() => { setRole('INVESTOR'); setStep('gate'); }}
            className="w-full py-3 rounded-xl bg-white text-black font-semibold"
          >
            I am an Investor
          </button>
          <button
            onClick={() => { setRole('FOUNDER'); setStep('setup'); }}
            className="w-full py-3 rounded-xl border border-zinc-700 font-semibold"
          >
            I am a Founder
          </button>
          <div className="pt-3 border-t border-zinc-800 grid grid-cols-2 gap-3 text-sm">
            <button onClick={() => submitOAuth('google')} className="py-2 rounded-lg border border-zinc-700 hover:border-zinc-500">
              Google OAuth
            </button>
            <button onClick={() => submitOAuth('linkedin')} className="py-2 rounded-lg border border-zinc-700 hover:border-zinc-500">
              LinkedIn OAuth
            </button>
          </div>
          <p className="text-xs text-zinc-400">
            Referral note: Please refer only Accredited Investors when inviting new investors.
          </p>
        </section>
      )}

      {step === 'gate' && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
          <h2 className="text-lg font-medium">Accredited Investor Qualification (Self-Attestation)</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setStep('consent')}
              className="flex-1 py-3 rounded-xl bg-white text-black font-semibold"
            >
              Accredited Investor
            </button>
            <button
              onClick={() => setSecReviewed(true)}
              className="px-4 rounded-xl border border-zinc-700 font-bold"
              title="SEC Criteria"
            >
              ?
            </button>
          </div>
          <button
            onClick={() => setStep('blocked')}
            className="w-full py-3 rounded-xl border border-zinc-700 font-semibold"
          >
            Non-Accredited Investor
          </button>
          {secReviewed && (
            <p className="text-xs text-emerald-400">
              SEC Criteria reviewed: $200k/$300k income, &gt;$1M net worth excl. primary residence, or Series 7/65/82 license.
            </p>
          )}
        </section>
      )}

      {step === 'blocked' && (
        <section className="rounded-2xl border border-amber-700/60 bg-zinc-950 p-6 space-y-4">
          <h2 className="text-lg font-semibold">Access Restricted</h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Sorry, according to SEC guidelines, investing in startups is risky and only accredited investors are allowed to invest in startups.
          </p>
          <button onClick={() => setStep('role')} className="px-4 py-2 rounded-lg border border-zinc-700 text-sm">
            Return to Start
          </button>
        </section>
      )}

      {step === 'consent' && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
          <button onClick={() => setSecReviewed(true)} className="text-sm text-sky-400 underline text-left">
            1. Review SEC Accredited Investor Criteria (required to enable consent)
          </button>
          <label className={`flex items-start gap-2 text-sm ${secReviewed ? 'cursor-pointer' : 'opacity-40'}`}>
            <input
              type="checkbox"
              disabled={!secReviewed}
              checked={consented}
              onChange={(e) => setConsented(e.target.checked)}
              className="mt-1"
            />
            <span>I have read and agree to the Privacy Policy and Terms of Use, including consent to electronic delivery.</span>
          </label>
          <button
            disabled={!consented}
            onClick={() => setStep('setup')}
            className="w-full py-3 rounded-xl bg-white text-black font-semibold disabled:opacity-40"
          >
            Continue to Account Setup →
          </button>
        </section>
      )}

      {step === 'setup' && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-3 text-sm">
          <h2 className="text-lg font-medium">Account Setup</h2>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2" />
            <input placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2" />
          </div>
          <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2" />
          <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2" />
          <input placeholder="Password (upper, number, symbol)" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2" />
          <p className={`text-xs ${strength.level === 'HIGH' ? 'text-emerald-400' : strength.level === 'MEDIUM' ? 'text-amber-400' : 'text-rose-400'}`}>
            Password strength: {strength.level}
          </p>
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <button onClick={submitRegister} className="w-full py-3 rounded-xl bg-white text-black font-semibold">
            Create Account (Skip KYC) →
          </button>
        </section>
      )}

      {step === 'bio' && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-3 text-sm">
          <h2 className="text-lg font-medium">Profile & Business Bio</h2>
          <input
            placeholder="Business Email (no Gmail/Yahoo)"
            value={bizEmail}
            onChange={(e) => setBizEmail(e.target.value)}
            className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2"
          />
          {bizEmail && (
            <p className={`text-xs ${isBusinessEmail(bizEmail) ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isBusinessEmail(bizEmail) ? 'Valid business email domain.' : 'Business email only (free domains rejected).'}
            </p>
          )}
          <div className="flex items-center gap-3">
            <input
              placeholder="Zip / Pin Code"
              value={postalCode}
              onChange={(e) => lookupZip(e.target.value)}
              className="w-36 rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2"
            />
            <span className="text-xs text-zinc-400">{cityState || 'Try 30301 or 10001'}</span>
          </div>
          <button onClick={() => setStep('done')} className="w-full py-3 rounded-xl bg-white text-black font-semibold">
            Complete Onboarding →
          </button>
        </section>
      )}

      {step === 'done' && (
        <section className="rounded-2xl border border-emerald-700/60 bg-zinc-950 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-emerald-400">Onboarding Complete</h2>
          <p className="text-sm text-zinc-300">Account <code>{userId}</code> ready with KYC skipped (`ENABLE_KYC=false`).</p>
          <Link href="/copilot" className="inline-block px-4 py-2 rounded-lg bg-white text-black text-sm font-semibold">
            Open LoopFI Copilot →
          </Link>
        </section>
      )}
    </main>
  );
}
