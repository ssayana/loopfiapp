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
      {/* Clean caption bar (replaces duplicate middle logo/buttons) */}
      <section className="bg-white border-b border-loopfi-border">
        <div className="max-w-6xl mx-auto px-6 py-5 text-center">
          <p className="font-display text-sm sm:text-base font-medium text-slate-700">
            Connecting Visionary Founders with Strategic Investors to Build the Future.
          </p>
        </div>
      </section>

      {/* Public Live Deals (open for Basic Customers, click prompts sign-in) */}
      <section className="max-w-6xl mx-auto px-6 py-8">
        <DealCarousel />
      </section>

      {/* General Chat for all Investors & Founders */}
      <section className="max-w-6xl mx-auto px-6 pb-8">
        <ChatRoom
          roomId="general"
          title="General Chat — Investors & Founders"
          subtitle="Open community forum for all LoopFI investors and founders to connect and discuss opportunities."
        />
      </section>

      {/* Key industries strip */}
      <section className="max-w-6xl mx-auto px-6 pb-10 text-center space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-loopfi-deep">
          Key Investment Industries
        </h2>
        <div className="flex flex-wrap justify-center gap-2">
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
