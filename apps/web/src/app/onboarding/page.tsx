'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { evaluatePasswordStrength, isBusinessEmail } from '@loopfi/sdui-schema';
import { UsernameInput } from '@/components/UsernameInput';

type Step = 'role' | 'gate' | 'blocked' | 'consent' | 'setup' | 'bio' | 'done';

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>('role');
  const [role, setRole] = useState<'INVESTOR' | 'FOUNDER'>('INVESTOR');
  const [secReviewed, setSecReviewed] = useState(false);
  const [secModalOpen, setSecModalOpen] = useState(false);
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
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [email, setEmail] = useState('');
  const [referredByCode, setReferredByCode] = useState('');

  // Social connect workflow on the Create Profile screen
  const [connectProvider, setConnectProvider] = useState<'google' | 'linkedin' | null>(null);
  const [connectedProvider, setConnectedProvider] = useState<'google' | 'linkedin' | null>(null);
  const [socialEmail, setSocialEmail] = useState('');
  const [socialFirstName, setSocialFirstName] = useState('');
  const [socialLastName, setSocialLastName] = useState('');
  const [referralCode, setReferralCode] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) setReferredByCode(ref.toUpperCase());
  }, []);

  useEffect(() => {
    if (!secModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSecModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [secModalOpen]);

  function openSecDisclosure() {
    setSecReviewed(true);
    setSecModalOpen(true);
  }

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
    if (!username.trim()) {
      setError('Please choose a unique username.');
      return;
    }
    if (usernameStatus === 'taken') {
      setError('Please choose an available username before continuing.');
      return;
    }

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role,
        firstName,
        lastName,
        username: username.trim(),
        email,
        password,
        referredByCode: referredByCode || undefined
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error?.message || data.error || 'Registration failed.');
      return;
    }
    setUserId(data.user.id);
    setReferralCode(data.user.referralCode ?? '');
    setStep('bio');
  }

  async function submitSocialConnect(e: React.FormEvent) {
    e.preventDefault();
    if (!connectProvider) return;
    setError('');
    if (username.trim() && usernameStatus === 'taken') {
      setError('Please choose an available unique username.');
      return;
    }

    const res = await fetch('/api/auth/oauth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: connectProvider,
        role,
        email: socialEmail.trim(),
        firstName: socialFirstName.trim(),
        lastName: socialLastName.trim(),
        username: username.trim() || undefined,
        referredByCode: referredByCode || undefined
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error?.message || data.error || 'Could not connect account.');
      return;
    }

    setUserId(data.user.id);
    setUsername(data.user.username);
    setEmail(data.user.email ?? socialEmail);
    setFirstName(data.user.firstName);
    setLastName(data.user.lastName);
    setReferralCode(data.user.referralCode ?? '');
    setConnectedProvider(connectProvider);
    setConnectProvider(null);
    setStep('bio');
  }

  return (
    <main className="max-w-lg mx-auto px-6 py-12 space-y-6">
      <header className="space-y-1 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
          LoopFI
        </p>
        <h1 className="text-2xl font-bold text-slate-900">Get Started</h1>
      </header>

      {/* Step 1: Clean role selection only */}
      {step === 'role' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
          <button
            onClick={() => {
              setRole('INVESTOR');
              setStep('gate');
            }}
            className="w-full py-3 rounded-xl bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep transition"
          >
            I am an Investor
          </button>
          <button
            onClick={() => {
              setRole('FOUNDER');
              setStep('setup');
            }}
            className="w-full py-3 rounded-xl border border-loopfi-border bg-loopfi-ice text-loopfi-navy font-semibold hover:border-loopfi-blue transition"
          >
            I am a Founder
          </button>
        </section>
      )}

      {step === 'gate' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Accredited Investor Qualification</h2>
          <p className="text-xs text-slate-500">Select your investor status. Click ? to learn more.</p>
          <div className="flex gap-2">
            <button
              onClick={() => setStep('consent')}
              className="flex-1 py-3 rounded-xl bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep"
            >
              Accredited Investor
            </button>
            <button
              onClick={openSecDisclosure}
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
          <button
            type="button"
            onClick={openSecDisclosure}
            className="text-sm text-loopfi-blue font-medium underline text-left hover:text-loopfi-deep"
          >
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
            Continue to Create Profile →
          </button>
        </section>
      )}

      {/* Next screen: Create Profile OR connect existing Google / LinkedIn credentials */}
      {step === 'setup' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4 text-sm">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900">Create Your Profile</h2>
            <p className="text-xs text-slate-500">
              Connect your existing Google or LinkedIn credentials, or create an account below.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => {
                setError('');
                setConnectProvider('google');
              }}
              className={`py-2.5 px-3 rounded-xl border font-semibold transition ${
                connectProvider === 'google'
                  ? 'border-loopfi-blue bg-loopfi-ice text-loopfi-navy'
                  : 'border-loopfi-border text-slate-700 hover:bg-loopfi-ice'
              }`}
            >
              Connect Google
            </button>
            <button
              type="button"
              onClick={() => {
                setError('');
                setConnectProvider('linkedin');
              }}
              className={`py-2.5 px-3 rounded-xl border font-semibold transition ${
                connectProvider === 'linkedin'
                  ? 'border-loopfi-blue bg-loopfi-ice text-loopfi-navy'
                  : 'border-loopfi-border text-slate-700 hover:bg-loopfi-ice'
              }`}
            >
              Connect LinkedIn
            </button>
          </div>

          {connectProvider ? (
            <form
              onSubmit={submitSocialConnect}
              className="rounded-xl border border-loopfi-border bg-loopfi-ice/60 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-loopfi-deep">
                  Connect {connectProvider === 'google' ? 'Google' : 'LinkedIn'} Account
                </span>
                <button
                  type="button"
                  onClick={() => setConnectProvider(null)}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="First Name"
                  value={socialFirstName}
                  onChange={(e) => setSocialFirstName(e.target.value)}
                  className="rounded-lg bg-white border border-loopfi-border px-3 py-2 text-xs sm:text-sm"
                />
                <input
                  required
                  placeholder="Last Name"
                  value={socialLastName}
                  onChange={(e) => setSocialLastName(e.target.value)}
                  className="rounded-lg bg-white border border-loopfi-border px-3 py-2 text-xs sm:text-sm"
                />
              </div>
              <input
                required
                type="email"
                placeholder={
                  connectProvider === 'google' ? 'Google Email Address' : 'LinkedIn Email Address'
                }
                value={socialEmail}
                onChange={(e) => setSocialEmail(e.target.value)}
                className="w-full rounded-lg bg-white border border-loopfi-border px-3 py-2 text-xs sm:text-sm"
              />
              <UsernameInput
                value={username}
                onChange={setUsername}
                onStatusChange={setUsernameStatus}
              />
              {error && <p className="text-xs text-rose-600">{error}</p>}
              <button
                type="submit"
                disabled={usernameStatus === 'taken'}
                className="w-full py-2.5 rounded-xl bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep disabled:opacity-40"
              >
                Continue with {connectProvider === 'google' ? 'Google' : 'LinkedIn'} →
              </button>
            </form>
          ) : (
            <div className="space-y-3 pt-2 border-t border-loopfi-border">
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
                />
                <input
                  placeholder="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
                />
              </div>
              <UsernameInput
                value={username}
                onChange={setUsername}
                onStatusChange={setUsernameStatus}
              />
              <input
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
              />
              <input
                placeholder="Password (upper, number, symbol)"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
              />
              <p
                className={`text-xs font-medium ${
                  strength.level === 'HIGH'
                    ? 'text-emerald-600'
                    : strength.level === 'MEDIUM'
                      ? 'text-amber-600'
                      : 'text-rose-600'
                }`}
              >
                Password strength: {strength.level}
              </p>
              {referredByCode && (
                <p className="text-xs text-loopfi-deep bg-loopfi-ice border border-loopfi-border rounded-lg px-3 py-2">
                  Referral code applied: <strong>{referredByCode}</strong>
                </p>
              )}
              {error && <p className="text-xs text-rose-600">{error}</p>}
              <button
                onClick={submitRegister}
                disabled={usernameStatus === 'taken'}
                className="w-full py-3 rounded-xl bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep disabled:opacity-40"
              >
                Create Account →
              </button>
            </div>
          )}
        </section>
      )}

      {step === 'bio' && (
        <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">Profile &amp; Business Bio</h2>
            {connectedProvider && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                Connected via {connectedProvider === 'google' ? 'Google' : 'LinkedIn'}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Username: <strong className="text-slate-800">@{username}</strong>
          </p>
          <input
            placeholder="Business Email"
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
            Welcome, <strong>@{username || 'member'}</strong>! Your LoopFI account is ready.
          </p>
          {referralCode && (
            <div className="rounded-xl bg-loopfi-ice border border-loopfi-border p-3 text-xs text-slate-700">
              Your unique referral code (also available in your Dashboard &amp; Profile):{' '}
              <strong className="text-loopfi-navy tracking-wider">{referralCode}</strong>
            </div>
          )}
          <Link
            href={role === 'FOUNDER' ? '/founder' : '/investor'}
            className="inline-block px-5 py-2.5 rounded-full bg-loopfi-blue text-white text-sm font-semibold hover:bg-loopfi-deep"
          >
            Go to Dashboard →
          </Link>
        </section>
      )}

      {secModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sec-disclosure-title"
          onClick={() => setSecModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-loopfi-border bg-white p-6 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-loopfi-border pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
                  SEC Disclosure
                </p>
                <h2 id="sec-disclosure-title" className="text-lg font-bold text-slate-900">
                  Accredited Investor Criteria
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSecModalOpen(false)}
                className="px-3 py-1 rounded-full border border-loopfi-border text-xs font-semibold text-slate-600 hover:bg-loopfi-ice hover:text-slate-900 transition"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              <p>
                Under U.S. Securities and Exchange Commission (SEC) Rule 501 of Regulation D, an
                individual qualifies as an <strong>Accredited Investor</strong> if they meet at
                least one of the following criteria:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Income Test:</strong> Earned individual income exceeding{' '}
                  <strong>$200,000</strong> (or <strong>$300,000</strong> combined with a spouse
                  or spousal equivalent) in each of the last two years, with a reasonable
                  expectation of the same in the current year.
                </li>
                <li>
                  <strong>Net Worth Test:</strong> Individual or joint net worth exceeding{' '}
                  <strong>$1,000,000</strong>, excluding the value of your primary residence.
                </li>
                <li>
                  <strong>Professional Credentials:</strong> Hold a Series{' '}
                  <strong>7, 65, or 82</strong> license in good standing.
                </li>
                <li>
                  <strong>Entity Qualification:</strong> Certain entities (e.g., family offices,
                  corporations, or trusts) with over <strong>$5,000,000</strong> in assets, or
                  where all equity owners are accredited investors.
                </li>
              </ul>
              <div className="rounded-xl bg-loopfi-ice border border-loopfi-border p-3 text-xs text-slate-600">
                <strong>Risk Disclosure:</strong> Private startup investments are speculative,
                illiquid, and involve a high degree of risk, including the possible loss of your
                entire investment.
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-loopfi-border">
              <button
                type="button"
                onClick={() => setSecModalOpen(false)}
                className="px-5 py-2 rounded-full bg-loopfi-blue text-white text-sm font-semibold hover:bg-loopfi-deep transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
