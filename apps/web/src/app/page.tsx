import { DealCarousel } from '@/components/DealCarousel';

const INDUSTRIES = [
  'AI / ML',
  'Brain-Computer Interfaces',
  'Advanced Robotics',
  'Enterprise SaaS',
  'HealthTech',
  'ClimateTech'
];

export default function HomePage() {
  return (
    <main className="space-y-8 py-8">
      {/* Investment Section at the TOP */}
      <section className="max-w-6xl mx-auto px-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-loopfi-border p-5 space-y-1.5 shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wide text-loopfi-blue">
              Market Opportunity
            </div>
            <div className="text-2xl font-bold text-slate-900">$600B+ annually</div>
            <p className="text-xs text-slate-600">
              Global startup funding market growing at 15% CAGR in early-stage investments.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-loopfi-border p-5 space-y-1.5 shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wide text-loopfi-blue">
              For Investors
            </div>
            <div className="text-lg font-bold text-slate-900">Vetted Deal Flow</div>
            <p className="text-xs text-slate-600">
              Curated opportunities, expert due diligence, and real-time portfolio tracking.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-loopfi-border p-5 space-y-1.5 shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wide text-loopfi-blue">
              For Founders
            </div>
            <div className="text-lg font-bold text-slate-900">Capital + Mentorship</div>
            <p className="text-xs text-slate-600">
              Strategic guidance from industry experts, investor discovery, and ongoing support.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-bold uppercase tracking-wider text-loopfi-deep mr-1">
            Key Industries:
          </span>
          {INDUSTRIES.map((ind) => (
            <span
              key={ind}
              className="px-3 py-1 rounded-full bg-white border border-loopfi-border text-xs font-semibold text-loopfi-navy"
            >
              {ind}
            </span>
          ))}
        </div>
      </section>

      {/* Live Deals Section below Investment Section */}
      <section className="max-w-6xl mx-auto px-6">
        <DealCarousel />
      </section>
    </main>
  );
}
