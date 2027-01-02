'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { LoopFILogo } from '@/components/LoopFILogo';

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Sign in failed.');
        return;
      }
      const safeNext = nextPath && nextPath.startsWith('/') ? nextPath : null;
      router.push(safeNext ?? data.landingRoute ?? '/investor');
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-md mx-auto px-6 py-14 space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center">
          <LoopFILogo size="md" variant="color" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Sign In</h1>
        <p className="text-xs text-slate-500">
          {nextPath
            ? 'Please sign in to view deal details, pitch decks, and invest.'
            : 'Four role-based login flows: Owner (Super User), Admin, Investor, and Founder.'}
        </p>
      </div>

      <form
        onSubmit={handleLogin}
        className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4 text-sm"
      >
        <label className="block space-y-1">
          <span className="text-xs font-medium text-slate-600">Email or Username</span>
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="owner@loopfi.vc"
            className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-slate-600">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg bg-loopfi-ice border border-loopfi-border px-3 py-2"
          />
        </label>
        {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-full bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Sign In →'}
        </button>
      </form>

      <div className="rounded-2xl border border-loopfi-border bg-white p-4 text-xs text-slate-600 space-y-1.5">
        <div className="font-bold text-loopfi-navy">
          Demo Test Accounts (Password: <code>LoopFI@2026!</code>)
        </div>
        <div>
          <strong>1. Super User / LoopFI Owner (Admin):</strong> <code>owner@loopfi.vc</code>
        </div>
        <div>
          <strong>2. Admin:</strong> <code>admin@loopfi.vc</code>
        </div>
        <div>
          <strong>3. Investor (Deals + Portfolio):</strong> <code>investor@loopfi.vc</code>
        </div>
        <div>
          <strong>4. Founder (Profile + Founder Hub):</strong> <code>founder@loopfi.vc</code>
        </div>
      </div>

      <p className="text-center text-xs text-slate-500">
        New to LoopFI?{' '}
        <Link href="/onboarding" className="text-loopfi-blue font-semibold hover:underline">
          Start Onboarding
        </Link>
      </p>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="max-w-md mx-auto px-6 py-16 text-center text-sm text-slate-500">
          Loading sign in...
        </main>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
