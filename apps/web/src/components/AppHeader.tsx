'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LoopFILogo } from './LoopFILogo';

const NAV_LINKS = [
  { href: '/deals', label: 'Deals' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/founder', label: 'Founder' },
  { href: '/copilot', label: 'Copilot' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/admin', label: 'Admin' }
];

export function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-loopfi-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="shrink-0 flex items-center">
          <LoopFILogo size="sm" variant="color" />
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto whitespace-nowrap text-xs sm:text-sm">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(item.href + '/'));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-full font-medium transition ${
                  active
                    ? 'bg-loopfi-blue text-white'
                    : 'text-slate-600 hover:text-loopfi-blue hover:bg-loopfi-ice'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/onboarding"
          className="hidden sm:inline-flex shrink-0 px-4 py-1.5 rounded-full bg-loopfi-deep text-white text-xs font-semibold hover:bg-loopfi-navy transition"
        >
          Get Started
        </Link>
      </div>
    </header>
  );
}
