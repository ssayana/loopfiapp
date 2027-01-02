import crypto from 'node:crypto';
import type {
  AdminInvestorApproval,
  ChatMessage,
  DealDetail,
  DealEngagementStatus,
  FounderDiscoveredInvestor,
  InvestorRosterEntry,
  MasterCountry,
  PlatformSettings,
  PortfolioInvestment,
  ProfileVisibility,
  SubscriptionTier,
  UserRole
} from '@loopfi/shared-types';

export interface StoredUser {
  id: string;
  username: string;
  email?: string;
  phone?: string;
  passwordHash?: string;
  oauthProvider?: 'google' | 'linkedin';
  emailVerified: boolean;
  phoneVerified: boolean;
  firstName: string;
  lastName: string;
  roles: UserRole[];
  isAccredited: boolean;
  accreditedAttestedAt?: string;
  termsAcceptedAt?: string;
  subscriptionTier: SubscriptionTier;
  profileVisibility: ProfileVisibility;
  biometricsEnabled: boolean;
  bioCompleted: boolean;
  founderProfileLinked?: boolean;
  referralCode: string;
  referredByCode?: string;
  bio?: Record<string, unknown>;
  createdAt: string;
}

export function generateUniqueReferralCode(seed = ''): string {
  const prefix = seed
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, 'X');
  for (let i = 0; i < 10; i++) {
    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const candidate = `LF-${prefix}${suffix}`;
    if (!store.users.some((u) => u.referralCode === candidate)) {
      return candidate;
    }
  }
  return `LF-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash?: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false;
  const [, salt, originalHex] = storedHash.split(':');
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export const POSTAL_DIRECTORY: Record<string, { city: string; state: string; countryCode: string }> = {
  '30301': { city: 'Atlanta', state: 'GA', countryCode: 'US' },
  '10001': { city: 'New York', state: 'NY', countryCode: 'US' },
  '94105': { city: 'San Francisco', state: 'CA', countryCode: 'US' },
  '75201': { city: 'Dallas', state: 'TX', countryCode: 'US' },
  '02110': { city: 'Boston', state: 'MA', countryCode: 'US' },
  '500081': { city: 'Hyderabad', state: 'TS', countryCode: 'IN' },
  '560001': { city: 'Bengaluru', state: 'KA', countryCode: 'IN' }
};

/**
 * Early-stage in-memory repository matching packages/db/schema.sql.
 * Swap reads/writes to Supabase or Neon Postgres client via DATABASE_URL.
 */

export const store: {
  settings: PlatformSettings;
  deals: DealDetail[];
  rosters: Record<string, Array<InvestorRosterEntry & { status: DealEngagementStatus }>>;
  portfolio: PortfolioInvestment[];
  discoverableInvestors: FounderDiscoveredInvestor[];
  countries: MasterCountry[];
  approvals: AdminInvestorApproval[];
  chatMessages: ChatMessage[];
  users: StoredUser[];
  wave1SentDeals: Set<string>;
  wave2SentDeals: Set<string>;
} = {
  settings: {
    id: 'default',
    defaultLeadCarryPct: 2,
    defaultExitCarryPct: 12,
    premiumMonthlyPriceUsd: 19.99,
    annualFreeMonths: 2,
    generalBlastDelayDays: 1,
    primaryPaymentProvider: 'PAYVELA',
    enableKyc: false,
    updatedAt: new Date().toISOString()
  },
  deals: [
    {
      id: 'aura-health',
      startupName: 'AuraHealth AI',
      logoText: 'AH',
      yearStarted: 2022,
      sector: 'HealthTech',
      subSector: 'Early Cancer Detection AI',
      summaryImageUrl: '/api/deals/aura-health/banner',
      createdAt: '2026-12-28T10:00:00.000Z',
      city: 'Atlanta',
      country: 'USA',
      revenueStatus: 'Steady Revenue',
      websiteUrl: 'https://aurahealth.example',
      linkedinUrl: 'https://linkedin.com/company/aurahealth-ai',
      plannedCloseDate: '2027-03-15',
      shortDescription:
        'Early cancer detection AI platform backed by serial healthcare founders and strategic angels.',
      mission: 'Make early oncology screening fast, affordable, and accessible in every clinic.',
      usp: '94% sensitivity across 3 hospital pilot cohorts with 4x lower inference cost.',
      askUsd: 500000,
      committedUsd: 375000,
      committedCount: 14,
      interestedCount: 45,
      leadInvestorName: 'Sekhar Medisetti',
      leadThesisMemo:
        'Strong clinical pilot retention (94%) and capital-efficient AI inference unit economics.',
      instrument: 'SAFE',
      roundCategory: 'Seed',
      preMoneyValuationUsd: 4500000,
      postMoneyValuationUsd: 5000000,
      equityDilutionPct: 10,
      founderCapitalInfusedUsd: 150000,
      leadCarryPct: 2,
      exitCarryPct: 12,
      minCommitmentUsd: 15000,
      status: 'LIVE',
      foundingTeam: [
        { name: 'Dr. Maya Patel', role: 'CEO & Co-Founder', linkedinUrl: 'https://linkedin.com' },
        { name: 'Arun Krishnan', role: 'CTO & Co-Founder', linkedinUrl: 'https://linkedin.com' }
      ],
      advisors: [
        { name: 'Dr. Robert Lin', role: 'Oncology Advisor', intro: 'Former Emory Lab Director' }
      ],
      keyMetrics: [
        { label: 'MRR', value: '$28k' },
        { label: 'MoM Growth', value: '18%' },
        { label: 'Gross Margin', value: '78%' },
        { label: 'Monthly Expenses', value: '$42k' }
      ],
      pitchDeckUrl: 'https://loopfi.vc/decks/aura-health-pitch.pdf',
      pitchVideoUrl: 'https://loopfi.vc/videos/aura-health-demo.mp4',
      financialPlanUrl: 'https://loopfi.vc/docs/aura-health-financials.xlsx',
      capTableUrl: 'https://loopfi.vc/docs/aura-health-captable.pdf',
      dueDiligenceSummary: 'Legal IP review clean; FDA Class II pre-sub scheduled for Q3. Risk Rating: A-.'
    },
    {
      id: 'finpulse-labs',
      startupName: 'FinPulse Labs',
      logoText: 'FP',
      yearStarted: 2021,
      sector: 'Enterprise SaaS',
      summaryImageUrl: '/api/deals/finpulse-labs/banner',
      createdAt: '2026-12-20T10:00:00.000Z',
      city: 'Dallas',
      country: 'USA',
      revenueStatus: 'Steady Revenue',
      websiteUrl: 'https://finpulse.example',
      plannedCloseDate: '2027-04-02',
      shortDescription:
        'Automated treasury and cash-flow intelligence for B2B SMBs with $42k MRR.',
      usp: 'Real-time multi-bank reconciliation and AI cash-runway alerts in under 5 minutes.',
      askUsd: 750000,
      committedUsd: 420000,
      committedCount: 11,
      interestedCount: 38,
      leadInvestorName: 'Vertex Seed Syndicate',
      leadThesisMemo: 'Fast payback period (<6 mo) and expanding mid-market pipeline.',
      instrument: 'SAFE',
      roundCategory: 'Seed',
      preMoneyValuationUsd: 6000000,
      postMoneyValuationUsd: 6750000,
      equityDilutionPct: 11.1,
      leadCarryPct: 2,
      exitCarryPct: 12,
      minCommitmentUsd: 10000,
      status: 'LIVE',
      foundingTeam: [
        { name: 'Elena Gomez', role: 'CEO & Founder', linkedinUrl: 'https://linkedin.com' }
      ],
      advisors: [],
      keyMetrics: [
        { label: 'MRR', value: '$42k' },
        { label: 'CAC Payback', value: '5.2 mo' },
        { label: 'Monthly Expenses', value: '$55k' }
      ],
      pitchDeckUrl: 'https://loopfi.vc/decks/finpulse-pitch.pdf',
      dueDiligenceSummary: 'SOC2 Type I complete; strong cohort retention (112% NRR). Risk Rating: B+.'
    },
    {
      id: 'voltgrid-climate',
      startupName: 'VoltGrid Climate',
      logoText: 'VG',
      yearStarted: 2023,
      sector: 'ClimateTech',
      summaryImageUrl: '/api/deals/voltgrid-climate/banner',
      createdAt: '2026-12-15T10:00:00.000Z',
      city: 'Boston',
      country: 'USA',
      revenueStatus: 'Pre-Revenue',
      plannedCloseDate: '2027-05-10',
      shortDescription:
        'AI battery optimization cutting commercial microgrid peak energy costs by 28%.',
      usp: 'Hardware-agnostic dispatch engine integrating with existing BMS deployments.',
      askUsd: 600000,
      committedUsd: 310000,
      committedCount: 9,
      interestedCount: 29,
      leadInvestorName: 'GreenArc Angels',
      leadThesisMemo: 'Defensible grid-pricing dataset with 3 signed enterprise pilots.',
      instrument: 'SAFE',
      roundCategory: 'Pre-Seed',
      leadCarryPct: 2,
      exitCarryPct: 12,
      minCommitmentUsd: 10000,
      status: 'LIVE',
      foundingTeam: [
        { name: 'Marcus Hale', role: 'CEO & Co-Founder', linkedinUrl: 'https://linkedin.com' }
      ],
      advisors: [],
      keyMetrics: [
        { label: 'Paid Pilots', value: '3' },
        { label: 'Monthly Expenses', value: '$29k' }
      ],
      pitchDeckUrl: 'https://loopfi.vc/decks/voltgrid-pitch.pdf',
      dueDiligenceSummary: 'Early commercialization stage; utility interconnection approvals pending. Risk Rating: B.'
    },
    {
      id: 'medgrid-bio',
      startupName: 'MedGrid Bio',
      logoText: 'MG',
      yearStarted: 2020,
      sector: 'HealthTech',
      summaryImageUrl: '/api/deals/medgrid-bio/banner',
      createdAt: '2026-01-14T10:00:00.000Z',
      city: 'San Francisco',
      country: 'USA',
      revenueStatus: 'Steady Revenue',
      plannedCloseDate: '2026-01-14',
      shortDescription:
        'Point-of-care diagnostics reducing cardiac lab turnaround from 48h to 12 minutes.',
      askUsd: 300000,
      committedUsd: 300000,
      committedCount: 18,
      interestedCount: 62,
      leadInvestorName: 'Bridgeway VC',
      leadThesisMemo: 'Oversubscribed seed round with FDA clearance milestone achieved.',
      instrument: 'CCPS',
      roundCategory: 'Pre-Seed',
      leadCarryPct: 2,
      exitCarryPct: 12,
      status: 'CLOSED',
      foundingTeam: [
        { name: 'Dr. Nina Rao', role: 'CEO & Founder', linkedinUrl: 'https://linkedin.com' }
      ],
      advisors: [],
      keyMetrics: [{ label: 'Clinics Live', value: '24' }],
      pitchDeckUrl: 'https://loopfi.vc/decks/medgrid-pitch.pdf',
      dueDiligenceSummary: 'Round closed Jan 2026. Quarterly updates routed to participating investors only.'
    }
  ],
  rosters: {
    'aura-health': [
      { userId: 'inv-1', displayName: 'Sekhar Medisetti', visibility: 'FULL', roleTitle: 'Lead Angel • PE', focusAreas: ['HealthTech', 'AI'], committedAmountUsd: 50000, status: 'COMMITTED' },
      { userId: 'inv-2', displayName: 'Priya Nair', visibility: 'NAME_ONLY', roleTitle: 'Surgeon', focusAreas: ['MedTech'], committedAmountUsd: 25000, status: 'COMMITTED' },
      { userId: 'inv-3', displayName: 'David Chen', visibility: 'FULL', roleTitle: 'VP Engineering', focusAreas: ['Enterprise SaaS', 'AI'], status: 'INTERESTED' },
      { userId: 'inv-4', displayName: 'Ananya Rao', visibility: 'NAME_ONLY', roleTitle: 'Managing Partner', focusAreas: ['ClimateTech'], status: 'INTERESTED' }
    ]
  },
  portfolio: [
    {
      id: 'inv-p1',
      year: 2025,
      startupName: 'MedGrid Bio',
      fundingStage: 'Seed',
      amountInvestedUsd: 25000,
      equityOwnedPct: 0.8,
      status: 'ACTIVE',
      currentRound: 'Series A',
      irrPct: 28,
      multipleX: 2.4,
      latestReportLabel: 'Q4 2026 Report'
    },
    {
      id: 'inv-p2',
      year: 2024,
      startupName: 'CloudLedger HQ',
      fundingStage: 'Pre-Seed',
      amountInvestedUsd: 20000,
      equityOwnedPct: 1.1,
      status: 'EXIT',
      irrPct: 42,
      multipleX: 3.1,
      latestReportLabel: 'Exit Summary PDF'
    }
  ],
  discoverableInvestors: [
    {
      userId: 'disc-1',
      displayName: 'Sekhar Medisetti',
      city: 'Atlanta',
      profession: 'Private Equity Partner',
      focusAreas: ['HealthTech', 'AI'],
      experienceLevel: 'High (25+ deals)'
    },
    {
      userId: 'disc-2',
      displayName: 'Dr. Nina Shah',
      city: 'Boston',
      profession: 'Surgeon',
      focusAreas: ['HealthTech', 'ClimateTech'],
      experienceLevel: 'Medium (10–25 deals)'
    },
    {
      userId: 'disc-3',
      displayName: 'David Chen',
      city: 'San Francisco',
      profession: 'Tech Executive',
      focusAreas: ['Enterprise SaaS', 'AI'],
      experienceLevel: 'Medium (10–25 deals)'
    }
  ],
  countries: [
    { code: 'AU', name: 'Australia', isActive: true },
    { code: 'CA', name: 'Canada', isActive: true },
    { code: 'DE', name: 'Germany', isActive: false },
    { code: 'IN', name: 'India', isActive: true },
    { code: 'SG', name: 'Singapore', isActive: true },
    { code: 'GB', name: 'United Kingdom', isActive: true },
    { code: 'US', name: 'United States', isActive: true }
  ],
  approvals: [
    { userId: 'apr-1', displayName: 'Rohan Mehta', email: 'rohan@meridiancap.com', isAccredited: true, status: 'PENDING' },
    { userId: 'apr-2', displayName: 'Sarah Jenkins', email: 'sarah@oakventures.io', isAccredited: true, status: 'APPROVED' }
  ],
  chatMessages: [
    {
      id: 'msg-gen-1',
      roomId: 'general',
      senderName: 'LoopFI Team',
      body: 'Welcome to the LoopFI General Chat! Investors & Founders can network, share ideas, and ask questions here.',
      sentAt: '2026-12-28T09:00:00.000Z'
    },
    {
      id: 'msg-1',
      roomId: 'deal-aura-health',
      senderName: 'Sekhar Medisetti (Lead)',
      body: 'Welcome to the AuraHealth AI deal chat! Happy to share pilot retention insights.',
      sentAt: new Date().toISOString()
    }
  ],
  users: [
    {
      id: 'owner-1',
      username: 'owner',
      email: 'owner@loopfi.vc',
      passwordHash: hashPassword('LoopFI@2026!'),
      emailVerified: true,
      phoneVerified: true,
      firstName: 'LoopFI',
      lastName: 'Owner',
      roles: ['COMPANY_OWNER', 'ADMIN'],
      isAccredited: true,
      subscriptionTier: 'PREMIUM',
      profileVisibility: 'FULL',
      biometricsEnabled: false,
      bioCompleted: true,
      referralCode: 'LF-OWN001',
      createdAt: '2026-12-01T00:00:00.000Z'
    },
    {
      id: 'admin-1',
      username: 'admin',
      email: 'admin@loopfi.vc',
      passwordHash: hashPassword('LoopFI@2026!'),
      emailVerified: true,
      phoneVerified: true,
      firstName: 'LoopFI',
      lastName: 'Admin',
      roles: ['ADMIN'],
      isAccredited: true,
      subscriptionTier: 'PREMIUM',
      profileVisibility: 'FULL',
      biometricsEnabled: false,
      bioCompleted: true,
      referralCode: 'LF-ADM001',
      createdAt: '2026-12-01T00:00:00.000Z'
    },
    {
      id: 'demo-investor-1',
      username: 'investor',
      email: 'investor@loopfi.vc',
      passwordHash: hashPassword('LoopFI@2026!'),
      emailVerified: true,
      phoneVerified: false,
      firstName: 'Demo',
      lastName: 'Investor',
      roles: ['INVESTOR'],
      isAccredited: true,
      subscriptionTier: 'BASIC',
      profileVisibility: 'FULL',
      biometricsEnabled: false,
      bioCompleted: false,
      referralCode: 'LF-INV001',
      createdAt: '2026-12-01T00:00:00.000Z'
    },
    {
      id: 'demo-founder-1',
      username: 'founder',
      email: 'founder@loopfi.vc',
      passwordHash: hashPassword('LoopFI@2026!'),
      emailVerified: true,
      phoneVerified: false,
      firstName: 'Demo',
      lastName: 'Founder',
      roles: ['FOUNDER'],
      isAccredited: false,
      subscriptionTier: 'BASIC',
      profileVisibility: 'FULL',
      biometricsEnabled: false,
      bioCompleted: false,
      referralCode: 'LF-FND001',
      createdAt: '2026-12-01T00:00:00.000Z'
    }
  ],
  wave1SentDeals: new Set(),
  wave2SentDeals: new Set()
};
