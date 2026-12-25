-- LoopFI (LoopFI Innovation Lab Inc) PostgreSQL Schema
-- Compatible with Supabase & Neon free-tier PostgreSQL
-- Incorporates all 11/26 & 12/02 feedback fixes; KYC intentionally excluded.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE user_role_enum AS ENUM (
  'INVESTOR',
  'FOUNDER',
  'CO_FOUNDER',
  'COMPANY_OWNER',
  'ADMIN'
);

CREATE TYPE subscription_tier_enum AS ENUM ('BASIC', 'PREMIUM');
CREATE TYPE payment_provider_enum AS ENUM ('PAYVELA', 'STRIPE');
CREATE TYPE profile_visibility_enum AS ENUM ('FULL', 'NAME_ONLY');
CREATE TYPE engagement_status_enum AS ENUM ('INTERESTED', 'COMMITTED', 'WITHDRAWN');

-- Admin-configurable platform settings (no code deploy required)
CREATE TABLE platform_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  default_lead_carry_pct NUMERIC(5,2) NOT NULL DEFAULT 2.00,
  default_exit_carry_pct NUMERIC(5,2) NOT NULL DEFAULT 12.00,
  premium_monthly_price_usd NUMERIC(8,2) NOT NULL DEFAULT 19.99,
  annual_free_months INT NOT NULL DEFAULT 2,
  primary_payment_provider payment_provider_enum NOT NULL DEFAULT 'PAYVELA',
  enable_kyc BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by_admin_id UUID
);

-- Core Users table (Argon2id password_hash, NO raw credit card details)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT UNIQUE,
  password_hash TEXT, -- Argon2id hash (nullable for OAuth-only users)
  oauth_provider TEXT, -- 'google' | 'linkedin'
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
  email_marketing_opt_in BOOLEAN NOT NULL DEFAULT TRUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  photo_url TEXT,
  date_of_birth DATE, -- Editable YYYY-MM-DD (12/02 feedback fix)
  profile_visibility profile_visibility_enum NOT NULL DEFAULT 'FULL',
  is_accredited BOOLEAN NOT NULL DEFAULT FALSE, -- Self-attestation
  accredited_attested_at TIMESTAMPTZ,
  terms_accepted_at TIMESTAMPTZ,
  subscription_tier subscription_tier_enum NOT NULL DEFAULT 'BASIC',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Role enum includes INVESTOR & ADMIN (11/26 feedback fix #1)
CREATE TABLE user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role user_role_enum NOT NULL,
  PRIMARY KEY (user_id, role)
);

-- Master Data (alphabetical sorting & soft deactivate per 12/02 feedback)
CREATE TABLE master_countries (
  code CHAR(2) PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE master_professions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE -- preserves historical links
);

CREATE TABLE master_business_statuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Addresses (City & State REQUIRED per 11/26 feedback fix #7)
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL CHECK (label IN ('INDIVIDUAL', 'BUSINESS', 'STARTUP')),
  line1 TEXT NOT NULL,
  line2 TEXT,
  line3 TEXT,
  line4 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  country_code CHAR(2) NOT NULL REFERENCES master_countries(code),
  postal_code TEXT NOT NULL
);

-- Investor Profile + many-to-many Professions (11/26 feedback fix #6)
CREATE TABLE investor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_name TEXT,
  business_email TEXT, -- validated non-free domain in app layer
  linkedin_url TEXT,
  website_url TEXT,
  brief_intro TEXT CHECK (char_length(brief_intro) <= 1500),
  expertise_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  help_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
  open_for_mentoring BOOLEAN NOT NULL DEFAULT FALSE,
  approval_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (approval_status IN ('PENDING', 'APPROVED', 'REJECTED'))
);

CREATE TABLE investor_professions (
  investor_profile_id UUID NOT NULL REFERENCES investor_profiles(id) ON DELETE CASCADE,
  profession_id UUID NOT NULL REFERENCES master_professions(id),
  PRIMARY KEY (investor_profile_id, profession_id)
);

-- Startups & Co-Founders (11/26 feedback fix #8)
CREATE TABLE startups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  logo_url TEXT,
  description TEXT NOT NULL,
  industry TEXT NOT NULL,
  sector TEXT NOT NULL,
  sub_sector TEXT,
  business_model TEXT,
  current_status TEXT,
  incorporation_date DATE,
  linkedin_url TEXT,
  website_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE startup_cofounders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  intro TEXT,
  linkedin_url TEXT
);

-- Deals (carry defaults pulled from platform_settings, overridable per deal)
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  round_category TEXT NOT NULL,
  instrument TEXT NOT NULL CHECK (instrument IN ('SAFE', 'CCPS', 'CONVERTIBLE_NOTE')),
  ask_usd NUMERIC(14,2) NOT NULL,
  pre_money_valuation_usd NUMERIC(14,2),
  post_money_valuation_usd NUMERIC(14,2),
  lead_carry_pct NUMERIC(5,2) NOT NULL DEFAULT 2.00,
  exit_carry_pct NUMERIC(5,2) NOT NULL DEFAULT 12.00,
  min_commitment_usd NUMERIC(12,2),
  lead_investor_name TEXT,
  lead_thesis_memo TEXT,
  planned_close_date DATE,
  status TEXT NOT NULL DEFAULT 'LIVE' CHECK (status IN ('LIVE', 'CLOSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Combined Interested & Committed table (11/26 feedback fix #11)
CREATE TABLE deal_engagements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status engagement_status_enum NOT NULL,
  committed_amount_usd NUMERIC(14,2),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (deal_id, user_id)
);

-- Closed Investments & Portfolio Tracking
CREATE TABLE investments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID NOT NULL REFERENCES deals(id),
  investor_user_id UUID NOT NULL REFERENCES users(id),
  amount_invested_usd NUMERIC(14,2) NOT NULL,
  equity_owned_pct NUMERIC(7,4),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXIT', 'SHUTDOWN')),
  irr_pct NUMERIC(7,2),
  multiple_x NUMERIC(7,2),
  documenso_doc_id TEXT,
  invested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Wave-Based Priority Email Blast System (AWS SES)
CREATE TABLE email_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'WAVE1_SENT', 'COMPLETED')),
  wave1_sent_at TIMESTAMPTZ,
  wave2_scheduled_at TIMESTAMPTZ,
  wave2_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE email_campaign_recipients (
  campaign_id UUID NOT NULL REFERENCES email_campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wave INT NOT NULL CHECK (wave IN (1, 2)),
  delivery_status TEXT NOT NULL DEFAULT 'SENT',
  ses_message_id TEXT,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (campaign_id, user_id) -- guarantees zero duplicate blasts across waves
);

-- Referral / Loyalty Program (Gold 5, Diamond 10, Platinum 20)
CREATE TABLE referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id UUID NOT NULL REFERENCES users(id),
  referred_email TEXT NOT NULL,
  referred_user_id UUID REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'INVITED' CHECK (status IN ('INVITED', 'CONVERTED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
