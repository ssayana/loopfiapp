import { NextResponse } from 'next/server';
import type { OnboardingStep } from '@loopfi/sdui-schema';

/**
 * Server-Driven UI (SDUI) config for Phase 1 onboarding.
 * Allows updating labels, rules, and social login options without an App Store release.
 */
export async function GET() {
  const steps: OnboardingStep[] = [
    {
      id: 'role-select',
      title: 'Welcome to LoopFI',
      type: 'role_select',
      enableKyc: false,
      requireSecLinkClickBeforeConsent: true,
      socialProviders: ['google', 'linkedin']
    },
    {
      id: 'accredited-gate',
      title: 'Investor Qualification (Self-Attestation)',
      type: 'accredited_gate',
      enableKyc: false,
      requireSecLinkClickBeforeConsent: true,
      socialProviders: ['google', 'linkedin']
    },
    {
      id: 'consent',
      title: 'Privacy Policy & Terms Consent',
      type: 'consent',
      enableKyc: false,
      requireSecLinkClickBeforeConsent: true,
      socialProviders: ['google', 'linkedin']
    },
    {
      id: 'account-setup',
      title: 'Account Setup & Security',
      type: 'account_setup',
      enableKyc: false,
      requireSecLinkClickBeforeConsent: true,
      socialProviders: ['google', 'linkedin']
    },
    {
      id: 'bio',
      title: 'Profile & Business Bio',
      type: 'bio',
      enableKyc: false,
      requireSecLinkClickBeforeConsent: true,
      socialProviders: ['google', 'linkedin']
    }
  ];

  return NextResponse.json({
    version: '1.0.0',
    brand: 'LoopFI',
    companyName: 'LoopFI Innovation Lab Inc',
    enableKyc: false,
    steps
  });
}
