import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-16 space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white text-black font-bold flex items-center justify-center">
          L1
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">LoopFI</h1>
          <p className="text-sm text-zinc-400">LoopFI Innovation Lab Inc • app.loopfi.vc</p>
        </div>
      </div>

      <p className="text-zinc-300 max-w-2xl leading-relaxed">
        Curated early-stage investing connecting strategic accredited investors with high-growth startups across{' '}
        <span className="text-white font-medium">Enterprise SaaS</span>,{' '}
        <span className="text-white font-medium">HealthTech</span>, and{' '}
        <span className="text-white font-medium">ClimateTech</span>.
      </p>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/deals"
          className="px-5 py-2.5 rounded-lg bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition"
        >
          Browse Deals →
        </Link>
        <Link
          href="/portfolio"
          className="px-5 py-2.5 rounded-lg border border-zinc-700 text-sm text-zinc-200 hover:border-zinc-500 transition"
        >
          Portfolio
        </Link>
        <Link
          href="/founder"
          className="px-5 py-2.5 rounded-lg border border-zinc-700 text-sm text-zinc-200 hover:border-zinc-500 transition"
        >
          Founder Hub
        </Link>
        <Link
          href="/onboarding"
          className="px-5 py-2.5 rounded-lg border border-zinc-700 text-sm text-zinc-200 hover:border-zinc-500 transition"
        >
          Onboarding
        </Link>
        <Link
          href="/copilot"
          className="px-5 py-2.5 rounded-lg border border-zinc-700 text-sm text-zinc-200 hover:border-zinc-500 transition"
        >
          LoopFI Copilot (Phase 1)
        </Link>
        <Link
          href="/pricing"
          className="px-5 py-2.5 rounded-lg border border-zinc-700 text-sm text-zinc-200 hover:border-zinc-500 transition"
        >
          Pricing
        </Link>
        <Link
          href="/admin"
          className="px-5 py-2.5 rounded-lg border border-zinc-700 text-sm text-zinc-200 hover:border-zinc-500 transition"
        >
          Admin Console
        </Link>
      </div>
    </main>
  );
}
