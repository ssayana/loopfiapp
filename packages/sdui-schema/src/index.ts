import { z } from 'zod';

/**
 * Shared Server-Driven UI (SDUI) & Phase 1 Agentic UI card schemas.
 * Both Expo (mobile) and Next.js (web) render components strictly from these typed payloads.
 */

export const OnboardingStepSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum(['role_select', 'accredited_gate', 'consent', 'account_setup', 'bio']),
  enableKyc: z.literal(false),
  requireSecLinkClickBeforeConsent: z.boolean().default(true),
  socialProviders: z.array(z.enum(['google', 'linkedin'])).default(['google', 'linkedin'])
});

export const CopilotCardSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('deal_comparison'),
    title: z.string(),
    tierEnforced: z.enum(['BASIC', 'PREMIUM']),
    rows: z.array(
      z.object({
        dealId: z.string(),
        startupName: z.string(),
        sector: z.string(),
        askUsd: z.number(),
        fundedPct: z.number(),
        ddScore: z.string().nullable() // null for BASIC tier (RBAC safe)
      })
    )
  }),
  z.object({
    kind: z.literal('founder_update_draft'),
    title: z.string(),
    subject: z.string(),
    body: z.string(),
    audienceLabel: z.string()
  }),
  z.object({
    kind: z.literal('tier_upsell'),
    title: z.string(),
    message: z.string(),
    monthlyPriceUsd: z.number(),
    annualPriceUsd: z.number()
  })
]);

export type CopilotCard = z.infer<typeof CopilotCardSchema>;
export type OnboardingStep = z.infer<typeof OnboardingStepSchema>;

export const PlatformSettingsUpdateSchema = z.object({
  defaultLeadCarryPct: z.number().min(0).max(50),
  defaultExitCarryPct: z.number().min(0).max(50),
  premiumMonthlyPriceUsd: z.number().min(0).max(999),
  annualFreeMonths: z.number().int().min(0).max(6).default(2),
  primaryPaymentProvider: z.enum(['PAYVELA', 'STRIPE'])
});

export const FREE_EMAIL_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'aol.com',
  'icloud.com'
];

export function isBusinessEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase() ?? '';
  return Boolean(domain) && !FREE_EMAIL_DOMAINS.includes(domain);
}
