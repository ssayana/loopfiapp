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
  generalBlastDelayDays: z.number().int().min(0).max(30).default(1),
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

export type PasswordStrength = {
  level: 'LOW' | 'MEDIUM' | 'HIGH';
  score: number;
  hasLength: boolean;
  hasUpper: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
};

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const hasLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const score = [hasLength, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
  const level = score >= 4 ? 'HIGH' : score === 3 ? 'MEDIUM' : 'LOW';
  return { level, score, hasLength, hasUpper, hasNumber, hasSpecial };
}

export const RegisterSchema = z.object({
  role: z.enum(['INVESTOR', 'FOUNDER']),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9._-]+$/),
  email: z.string().email().optional(),
  phone: z.string().min(7).max(20).optional(),
  password: z.string().min(8),
  referredByCode: z.string().max(24).optional()
}).refine((d) => Boolean(d.email || d.phone), {
  message: 'Either email or phone number is required'
});

export const LoginSchema = z.object({
  identifier: z.string().min(1),
  password: z.string().min(1)
});

export const OAuthSchema = z.object({
  provider: z.enum(['google', 'linkedin']),
  role: z.enum(['INVESTOR', 'FOUNDER']),
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9._-]+$/).optional(),
  referredByCode: z.string().max(24).optional()
});

export const AccreditedAttestationSchema = z.object({
  userId: z.string().min(1),
  isAccredited: z.boolean(),
  secCriteriaReviewed: z.boolean(),
  termsAccepted: z.boolean()
});

export const InvestorBioSchema = z.object({
  userId: z.string().min(1),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  professions: z.array(z.string().min(1)).min(1),
  companyName: z.string().min(1),
  businessEmail: z.string().email().refine(isBusinessEmail, {
    message: 'Business email only (Gmail, Yahoo, Outlook, etc. are not accepted).'
  }),
  addressLine1: z.string().min(1),
  addressLine2: z.string().optional(),
  addressLine3: z.string().optional(),
  addressLine4: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  countryCode: z.string().length(2),
  postalCode: z.string().min(3),
  briefIntro: z.string().min(10).max(1500),
  expertiseTags: z.array(z.string()).min(1),
  openForMentoring: z.boolean(),
  profileVisibility: z.enum(['FULL', 'NAME_ONLY']),
  biometricsEnabled: z.boolean().default(false)
});
