'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LoopFILogo } from './LoopFILogo';

interface MeResponse {
  authenticated: boolean;
  isAdminEligible: boolean;
  canAccessFounderSection: boolean;
  user: { firstName: string; roles: string[] } | null;
}

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<MeResponse>({
    authenticated: false,
    isAdminEligible: false,
    canAccessFounderSection: false,
    user: null
  });

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then(setMe)
      .catch(() => {});
  }, [pathname]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setMe({
      authenticated: false,
      isAdminEligible: false,
      canAccessFounderSection: false,
      user: null
    });
    router.push('/');
    router.refresh();
  }

  const navLinks = !me.authenticated
    ? []
    : [
        { href: '/deals', label: 'Deals' },
        { href: '/portfolio', label: 'Portfolio' },
        ...(me.canAccessFounderSection
          ? [
              { href: '/founder', label: 'Founder' },
              { href: '/pricing', label: 'Pricing' }
            ]
          : []),
        ...(me.isAdminEligible ? [{ href: '/admin', label: 'Admin' }] : [])
      ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-loopfi-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Link href="/" className="shrink-0 flex items-center focus:outline-none">
            <LoopFILogo size="sm" variant="color" />
          </Link>
          <p
            className={`font-display font-semibold bg-loopfi-blue text-white rounded-full px-4 py-1.5 shadow-sm whitespace-nowrap ${
              me.authenticated
                ? 'hidden 2xl:block text-[12px]'
                : 'hidden lg:block text-[12px] xl:text-[14px]'
            }`}
          >
            Connecting Visionary Founders with Strategic Investors to Build the Future.
          </p>
        </div>

        {navLinks.length > 0 && (
          <nav className="flex items-center gap-1 overflow-x-auto whitespace-nowrap text-xs sm:text-sm">
            {navLinks.map((item) => {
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
        )}

        <div className="flex items-center gap-2 shrink-0 text-xs">
          {me.authenticated ? (
            <>
              <span className="hidden sm:inline text-slate-600 font-medium">
                {me.user?.firstName}
                {me.isAdminEligible ? ' (Super User)' : ''}
              </span>
              <button
                onClick={logout}
                className="px-3 py-1.5 rounded-full border border-loopfi-border text-slate-700 font-semibold hover:bg-loopfi-ice transition"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3.5 py-1.5 rounded-full border border-loopfi-border text-loopfi-deep font-semibold hover:bg-loopfi-ice transition"
              >
                Sign In
              </Link>
              {pathname !== '/onboarding' && !pathname.startsWith('/onboarding/') && (
                <Link
                  href="/onboarding"
                  className="px-4 py-1.5 rounded-full bg-loopfi-deep text-white font-semibold hover:bg-loopfi-navy transition"
                >
                  Get Started
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
