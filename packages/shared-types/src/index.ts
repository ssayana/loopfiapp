export type UserRole =
  | 'INVESTOR'
  | 'FOUNDER'
  | 'CO_FOUNDER'
  | 'COMPANY_OWNER'
  | 'ADMIN';

/**
 * Super-user roles allowed to access the Admin Console & Deal creation tools.
 * Regular FOUNDER accounts use the Founder Profile & Founder Hub flow.
 */
export const ADMIN_ELIGIBLE_ROLES: UserRole[] = [
  'ADMIN',
  'COMPANY_OWNER'
];

export function isAdminOrSuperUser(roles: UserRole[] = []): boolean {
  return roles.some((r) => ADMIN_ELIGIBLE_ROLES.includes(r));
}

/**
 * Investors cannot see Founder or Pricing sections unless they are also
 * a Founder (or Admin/Owner) OR have linked their Founder profile.
 */
export function canAccessFounderAndPricing(
  roles: UserRole[] = [],
  founderProfileLinked = false
): boolean {
  if (founderProfileLinked) return true;
  return roles.some((r) =>
    ['ADMIN', 'COMPANY_OWNER', 'FOUNDER', 'CO_FOUNDER'].includes(r)
  );
}

export type SubscriptionTier = 'BASIC' | 'PREMIUM';
export type PaymentProviderType = 'PAYVELA' | 'STRIPE';
export type ProfileVisibility = 'FULL' | 'NAME_ONLY';
export type DealEngagementStatus = 'INTERESTED' | 'COMMITTED' | 'WITHDRAWN';
export type SectorFocus = 'Enterprise SaaS' | 'HealthTech' | 'ClimateTech';

export interface PlatformSettings {
  id: string;
  defaultLeadCarryPct: number;        // Default: 2.0
  defaultExitCarryPct: number;        // Default: 12.0
  premiumMonthlyPriceUsd: number;     // Default: 19.99
  annualFreeMonths: number;           // Default: 2 ($199.90/yr)
  generalBlastDelayDays: number;      // Default: 1 day after Premium Early Access
  primaryPaymentProvider: PaymentProviderType;
  enableKyc: boolean;                 // Locked false per scope
  updatedAt: string;
  updatedByAdminId?: string;
}

export interface DealSummary {
  id: string;
  startupName: string;
  logoText: string;
  yearStarted: number;
  sector: SectorFocus | string;
  subSector?: string;
  plannedCloseDate: string;
  shortDescription: string;
  summaryImageUrl?: string;
  askUsd: number;
  committedUsd: number;
  committedCount: number;
  interestedCount: number;
  leadInvestorName: string;
  leadThesisMemo: string;
  instrument: 'SAFE' | 'CCPS' | 'CONVERTIBLE_NOTE';
  roundCategory: string;
  leadCarryPct: number;
  exitCarryPct: number;
  minCommitmentUsd?: number;
  status: 'LIVE' | 'CLOSED';
  createdAt?: string;
  userEngagement?: DealEngagementStatus | null;
}

export interface DealTeamMember {
  name: string;
  role: string;
  intro?: string;
  linkedinUrl?: string;
}

export interface DealDetail extends DealSummary {
  city?: string;
  country?: string;
  revenueStatus?: string;
  websiteUrl?: string;
  linkedinUrl?: string;
  mission?: string;
  vision?: string;
  usp?: string;
  patents?: string; // omitted from UI when empty
  preMoneyValuationUsd?: number;
  postMoneyValuationUsd?: number;
  equityDilutionPct?: number;
  founderCapitalInfusedUsd?: number;
  foundingTeam: DealTeamMember[];
  advisors: DealTeamMember[];
  keyMetrics: Array<{ label: string; value: string }>;
  pitchDeckUrl?: string;
  pitchVideoUrl?: string;
  financialPlanUrl?: string;
  capTableUrl?: string;
  dueDiligenceSummary?: string;
}

export interface InvestorRosterEntry {
  userId: string;
  displayName: string;
  visibility: ProfileVisibility;
  roleTitle?: string;
  focusAreas?: string[];
  committedAmountUsd?: number;
}

export interface EmailCampaign {
  id: string;
  dealId: string;
  subject: string;
  status: 'DRAFT' | 'WAVE1_SENT' | 'COMPLETED';
  wave1Count: number;
  wave2Count: number;
  skippedDuplicateCount: number;
  wave1SentAt?: string;
  wave2ScheduledAt?: string;
  wave2SentAt?: string;
}

export interface PortfolioInvestment {
  id: string;
  year: number;
  startupName: string;
  fundingStage: string;
  amountInvestedUsd: number;
  equityOwnedPct: number;
  status: 'ACTIVE' | 'EXIT' | 'SHUTDOWN';
  currentRound?: string;
  irrPct: number;
  multipleX: number;
  latestReportLabel: string;
}

export interface FounderDiscoveredInvestor {
  userId: string;
  displayName: string;
  city: string;
  profession: string;
  focusAreas: string[];
  experienceLevel: string;
  // Privacy rule: fullAddress, email, and phone are NEVER exposed here.
}

export interface MasterCountry {
  code: string;
  name: string;
  isActive: boolean;
}

export interface AdminInvestorApproval {
  userId: string;
  displayName: string;
  email: string;
  isAccredited: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderName: string;
  body: string;
  sentAt: string;
}

export function computeAnnualPremiumPrice(
  monthlyPriceUsd: number,
  annualFreeMonths = 2
): number {
  const paidMonths = Math.max(1, 12 - annualFreeMonths);
  return Number((monthlyPriceUsd * paidMonths).toFixed(2));
}
