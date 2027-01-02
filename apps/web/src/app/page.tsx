import Link from 'next/link';
import { LoopFILogo } from '@/components/LoopFILogo';
import { DealCarousel } from '@/components/DealCarousel';
import { ChatRoom } from '@/components/ChatRoom';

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
    <main>
      {/* Hero inspired by LoopFI brand deck slide 1 */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-loopfi-ice to-loopfi-ice border-b border-loopfi-border">
        <div className="max-w-5xl mx-auto px-6 py-20 text-center space-y-6">
          <div className="flex justify-center">
            <LoopFILogo size="lg" variant="color" />
          </div>
          <p className="font-display text-lg sm:text-xl font-normal text-slate-800 max-w-2xl mx-auto leading-relaxed">
            Connecting Visionary Founders with Strategic Investors to Build the Future.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/deals"
              className="px-6 py-3 rounded-full bg-loopfi-blue text-white text-sm font-semibold hover:bg-loopfi-deep shadow-sm transition"
            >
              Browse Live Deals →
            </Link>
            <Link
              href="/onboarding"
              className="px-6 py-3 rounded-full bg-white text-loopfi-deep border border-loopfi-border text-sm font-semibold hover:border-loopfi-blue transition"
            >
              Get Started
            </Link>
            <Link
              href="/admin#copilot"
              className="px-6 py-3 rounded-full bg-loopfi-navy text-white text-sm font-semibold hover:bg-loopfi-deep transition"
            >
              Admin & Copilot
            </Link>
          </div>
        </div>
      </section>

      {/* 30-second rotating Featured Live Deal Summary Banners */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        <DealCarousel />
      </section>

      {/* General Chat for all Investors & Founders */}
      <section className="max-w-6xl mx-auto px-6 pb-10">
        <ChatRoom
          roomId="general"
          title="General Chat — Investors & Founders"
          subtitle="Open community forum for all LoopFI investors and founders to connect and discuss opportunities."
        />
      </section>

      {/* Value props band inspired by LoopFI deck slides 3, 6 & 8 */}
      <section className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl bg-white border border-loopfi-border p-6 space-y-2 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wide text-loopfi-blue">Market Opportunity</div>
          <div className="text-2xl font-bold text-slate-900">$600B+ annually</div>
          <p className="text-sm text-slate-600">
            Global startup funding market growing at 15% CAGR in early-stage investments.
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-loopfi-border p-6 space-y-2 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wide text-loopfi-blue">For Founders</div>
          <div className="text-xl font-bold text-slate-900">Capital + Mentorship</div>
          <p className="text-sm text-slate-600">
            Strategic guidance from industry experts, investor discovery, and portfolio support.
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-loopfi-border p-6 space-y-2 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wide text-loopfi-blue">For Investors</div>
          <div className="text-xl font-bold text-slate-900">Vetted Deal Flow</div>
          <p className="text-sm text-slate-600">
            Curated opportunities, expert due diligence, and real-time portfolio management.
          </p>
        </div>
      </section>

      {/* Key industries strip */}
      <section className="max-w-6xl mx-auto px-6 pb-8 text-center space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-loopfi-deep">
          Key Investment Industries
        </h2>
        <div className="flex flex-wrap justify-center gap-2.5">
          {INDUSTRIES.map((ind) => (
            <span
              key={ind}
              className="px-4 py-1.5 rounded-full bg-white border border-loopfi-border text-xs font-semibold text-loopfi-navy"
            >
              {ind}
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}
