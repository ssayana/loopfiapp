'use client';

import { useEffect, useState } from 'react';

interface ReferralData {
  referralCode: string;
  inviteUrl: string;
  reminder: string;
  convertedCount: number;
  tier: string;
  nextTarget: number;
}

export function ReferralCard() {
  const [data, setData] = useState<ReferralData | null>(null);
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);
  const [email, setEmail] = useState('');
  const [inviteStatus, setInviteStatus] = useState('');

  useEffect(() => {
    fetch('/api/referrals', { cache: 'no-store' })
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  async function copy(text: string, kind: 'code' | 'link') {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  async function sendInvite(e: React.FormEvent) {
    e.preventDefault();
    setInviteStatus('');
    const res = await fetch('/api/referrals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ referredEmail: email })
    });
    if (res.ok) {
      setInviteStatus(`Invite sent to ${email}.`);
      setEmail('');
    } else {
      setInviteStatus('Enter a valid email address.');
    }
  }

  if (!data) return null;

  return (
    <section className="rounded-2xl border border-loopfi-border bg-white p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            Referrals &amp; Loyalty
          </p>
          <h2 className="text-lg font-bold text-slate-900">Your Unique Referral Code</h2>
          <p className="text-xs text-slate-500 mt-0.5">{data.reminder}</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-loopfi-ice border border-loopfi-border text-xs font-semibold text-loopfi-deep">
          {data.tier} • {data.convertedCount}/{data.nextTarget} referrals
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-loopfi-ice border border-loopfi-border p-3.5">
        <code className="text-base sm:text-lg font-extrabold tracking-widest text-loopfi-navy">
          {data.referralCode}
        </code>
        <div className="flex gap-2 ml-auto text-xs">
          <button
            type="button"
            onClick={() => copy(data.referralCode, 'code')}
            className="px-3.5 py-1.5 rounded-full bg-loopfi-blue text-white font-semibold hover:bg-loopfi-deep transition"
          >
            {copied === 'code' ? 'Copied Code ✓' : 'Copy Code'}
          </button>
          <button
            type="button"
            onClick={() => copy(data.inviteUrl, 'link')}
            className="px-3.5 py-1.5 rounded-full bg-white border border-loopfi-border text-loopfi-deep font-semibold hover:border-loopfi-blue transition"
          >
            {copied === 'link' ? 'Copied Link ✓' : 'Copy Invite Link'}
          </button>
        </div>
      </div>

      <form onSubmit={sendInvite} className="flex flex-wrap gap-2 text-xs">
        <input
          required
          type="email"
          placeholder="Invite an Accredited Investor by email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 min-w-[220px] rounded-full bg-loopfi-ice border border-loopfi-border px-4 py-2 outline-none focus:border-loopfi-blue"
        />
        <button
          type="submit"
          className="px-5 py-2 rounded-full bg-loopfi-deep text-white font-semibold hover:bg-loopfi-navy transition"
        >
          Send Invite
        </button>
      </form>
      {inviteStatus && <p className="text-xs font-medium text-emerald-700">{inviteStatus}</p>}
    </section>
  );
}
