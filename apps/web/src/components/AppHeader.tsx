'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LoopFILogo } from './LoopFILogo';

interface MeResponse {
  authenticated: boolean;
  isAdminEligible: boolean;
  canAccessFounderSection: boolean;
  user: {
    id: string;
    email?: string;
    firstName: string;
    lastName?: string;
    roles: string[];
    subscriptionTier?: 'BASIC' | 'PREMIUM';
    referralCode?: string;
  } | null;
}

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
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

  useEffect(() => {
    if (!menuOpen) return;
    function onOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', onOutsideClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  async function logout() {
    setMenuOpen(false);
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

  async function copyReferralCode() {
    const code = me.user?.referralCode;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 1800);
    } catch {
      setCopiedRef(false);
    }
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

  const isPremium = me.user?.subscriptionTier === 'PREMIUM';
  const tierLabel = isPremium ? 'Premium' : 'Basic';
  const memberName = [me.user?.firstName, me.user?.lastName].filter(Boolean).join(' ') || 'Member';
  const profileHref = me.isAdminEligible
    ? '/admin'
    : me.user?.roles.includes('FOUNDER') && !me.user?.roles.includes('INVESTOR')
      ? '/profile/founder'
      : '/profile/investor';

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
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-loopfi-border bg-white hover:bg-loopfi-ice transition"
              >
                <span className="font-semibold text-slate-800 max-w-[140px] truncate">
                  {memberName}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                    isPremium
                      ? 'bg-loopfi-blue text-white'
                      : 'bg-loopfi-ice border border-loopfi-border text-loopfi-deep'
                  }`}
                >
                  {tierLabel}
                </span>
                <span className="text-slate-400 text-[10px]">▾</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-loopfi-border bg-white shadow-xl p-2 space-y-1 z-50">
                  <div className="px-3 py-2 border-b border-loopfi-ice">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 truncate">{memberName}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          isPremium
                            ? 'bg-loopfi-blue text-white'
                            : 'bg-loopfi-ice border border-loopfi-border text-loopfi-deep'
                        }`}
                      >
                        {tierLabel}
                      </span>
                    </div>
                    {me.user?.email && (
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{me.user.email}</p>
                    )}
                  </div>

                  <Link
                    href={profileHref}
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-slate-700 font-medium hover:bg-loopfi-ice transition"
                  >
                    My Profile
                  </Link>

                  <div className="px-3 py-2 rounded-xl bg-loopfi-ice/70 border border-loopfi-border/60 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-loopfi-deep">
                        Refer an Accredited Investor
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-[11px] font-bold text-loopfi-navy tracking-wider">
                        {me.user?.referralCode ?? 'LF-INV001'}
                      </code>
                      <button
                        type="button"
                        onClick={copyReferralCode}
                        className="px-2 py-0.5 rounded-full bg-loopfi-blue text-white text-[10px] font-semibold hover:bg-loopfi-deep"
                      >
                        {copiedRef ? 'Copied ✓' : 'Copy Code'}
                      </button>
                    </div>
                  </div>

                  {!isPremium && (
                    <Link
                      href="/pricing"
                      onClick={() => setMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-loopfi-blue font-semibold hover:bg-loopfi-ice transition"
                    >
                      Upgrade to Premium →
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={logout}
                    className="w-full text-left px-3 py-2 rounded-xl text-rose-600 font-semibold hover:bg-rose-50 transition border-t border-loopfi-ice mt-1"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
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
