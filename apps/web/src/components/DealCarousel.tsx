'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { DealDetail } from '@loopfi/shared-types';

/**
 * Displays published Live Deals with their generated Deal Summary Banner image.
 * Automatically rotates every 30 seconds when more than one deal exists.
 */
export function DealCarousel() {
  const [deals, setDeals] = useState<DealDetail[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    fetch('/api/deals?status=LIVE', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setDeals(d.deals ?? []))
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

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-loopfi-blue">
            Featured Live Deals • Auto-rotates every 30s
          </p>
          <h2 className="text-lg font-bold text-slate-900">
            Newest Opportunities ({index + 1} of {deals.length})
          </h2>
        </div>
        {deals.length > 1 && (
          <div className="flex items-center gap-2 text-xs">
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
          </div>
        )}
      </div>

      <Link
        href={`/deals/${active.id}`}
        className="block rounded-3xl overflow-hidden border border-loopfi-border shadow-md hover:shadow-lg transition"
      >
        <img
          src={active.summaryImageUrl ?? `/api/deals/${active.id}/banner`}
          alt={`${active.startupName} — ${active.sector} Deal Summary`}
          className="w-full h-auto block"
        />
      </Link>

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
