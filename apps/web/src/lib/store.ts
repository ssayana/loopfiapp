import crypto from 'node:crypto';
import type {
  DealSummary,
  PlatformSettings,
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
  bio?: Record<string, unknown>;
  createdAt: string;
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
  deals: DealSummary[];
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
      plannedCloseDate: '2027-03-15',
      shortDescription:
        'Early cancer detection AI platform backed by serial healthcare founders and strategic angels.',
      askUsd: 500000,
      committedUsd: 375000,
      committedCount: 14,
      interestedCount: 45,
      leadInvestorName: 'Sekhar Medisetti',
      leadThesisMemo:
        'Strong clinical pilot retention (94%) and capital-efficient AI inference unit economics.',
      instrument: 'SAFE',
      roundCategory: 'Seed',
      leadCarryPct: 2,
      exitCarryPct: 12,
      minCommitmentUsd: 15000,
      status: 'LIVE'
    },
    {
      id: 'finpulse-labs',
      startupName: 'FinPulse Labs',
      logoText: 'FP',
      yearStarted: 2021,
      sector: 'Enterprise SaaS',
      plannedCloseDate: '2027-04-02',
      shortDescription:
        'Automated treasury and cash-flow intelligence for B2B SMBs with $42k MRR.',
      askUsd: 750000,
      committedUsd: 420000,
      committedCount: 11,
      interestedCount: 38,
      leadInvestorName: 'Vertex Seed Syndicate',
      leadThesisMemo: 'Fast payback period (<6 mo) and expanding mid-market pipeline.',
      instrument: 'SAFE',
      roundCategory: 'Seed',
      leadCarryPct: 2,
      exitCarryPct: 12,
      minCommitmentUsd: 10000,
      status: 'LIVE'
    },
    {
      id: 'voltgrid-climate',
      startupName: 'VoltGrid Climate',
      logoText: 'VG',
      yearStarted: 2023,
      sector: 'ClimateTech',
      plannedCloseDate: '2027-05-10',
      shortDescription:
        'AI battery optimization cutting commercial microgrid peak energy costs by 28%.',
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
      status: 'LIVE'
    }
  ],
  users: [],
  wave1SentDeals: new Set(),
  wave2SentDeals: new Set()
};
