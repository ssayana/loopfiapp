'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { DealDetail } from '@loopfi/shared-types';

/**
 * Displays published Live Deals (open for Basic customers) with their generated
 * Deal Summary Banner image. Auto-rotates every 30s when more than one deal exists.
 * Clicking a deal while logged out prompts sign-in (/login?next=/deals/[id]).
 */
export function DealCarousel() {
  const router = useRouter();
  const [deals, setDeals] = useState<DealDetail[]>([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    fetch('/api/deals?status=LIVE', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setDeals(d.deals ?? []))
      .catch(() => {});

    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((m) => setAuthenticated(Boolean(m.authenticated)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (deals.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % deals.length);
    }, 30_000);
    return () => clearInterval(timer);
  }, [deals.length]);

  if (deals.length === 0) return null;

  const active = deals[index % deals.length];

  function handleDealClick() {
    if (!authenticated) {
      router.push(`/login?next=${encodeURIComponent(`/deals/${active.id}`)}`);
      return;
    }
    router.push(`/deals/${active.id}`);
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            Live Deals Open for Basic Customers • Auto-rotates every 30s
          </p>
          <h2 className="text-lg font-bold text-slate-900">
            Featured Live Deal ({index + 1} of {deals.length})
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs">
          {!authenticated && (
            <span className="px-2.5 py-1 rounded-full bg-white border border-loopfi-border text-loopfi-deep font-medium">
              Sign in to view details
            </span>
          )}
          {deals.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev - 1 + deals.length) % deals.length)}
                className="px-3 py-1 rounded-full bg-white border border-loopfi-border text-slate-700 hover:border-loopfi-blue"
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % deals.length)}
                className="px-3 py-1 rounded-full bg-white border border-loopfi-border text-slate-700 hover:border-loopfi-blue"
              >
                Next →
              </button>
            </>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleDealClick}
        className="w-full text-left block rounded-3xl overflow-hidden border border-loopfi-border shadow-md hover:shadow-lg transition cursor-pointer focus:outline-none"
      >
        <img
          src={active.summaryImageUrl ?? `/api/deals/${active.id}/banner`}
          alt={`${active.startupName} — ${active.sector} Deal Summary`}
          className="w-full h-auto block"
        />
      </button>

      {deals.length > 1 && (
        <div className="flex items-center justify-center gap-2">
          {deals.map((d, idx) => (
            <button
              key={d.id}
              type="button"
              aria-label={`Show ${d.startupName}`}
              onClick={() => setIndex(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === index ? 'w-8 bg-loopfi-blue' : 'w-2 bg-loopfi-border hover:bg-loopfi-sky'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
