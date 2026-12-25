# LoopFIApp — LoopFI Innovation Lab Inc

Monorepo for **LoopFI** (iOS & Android mobile app via **Expo / React Native**, **Next.js** Web Portal & Admin Console on **Vercel**, **Server-Driven UI**, and **Phase 1 Agentic UI Copilot**).

> **Scope note:** KYC validation is intentionally excluded (`ENABLE_KYC=false`) behind a clean feature flag so it can be added later without refactoring onboarding.

## Repository Structure

```text
LoopFIApp/
├── apps/
│   ├── mobile/          # React Native + Expo Router (iOS & Android)
│   └── web/             # Next.js App Router (Admin Console + API + Copilot)
└── packages/
    ├── db/              # PostgreSQL schema & seed data (Supabase / Neon)
    ├── esign/           # ESignProvider adapter (Documenso near-$0 cost)
    ├── payments/        # PaymentGateway adapter (PayVela primary, Stripe fallback)
    ├── sdui-schema/     # Shared SDUI & Agentic UI card schemas (Zod)
    └── shared-types/    # Shared domain models (Roles, Deals, Settings, Blasts)
```

## Quick Start

1. **Install dependencies** (Node.js 20+ required):
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
3. **Initialize database** (Supabase or Neon free tier):
   Run `packages/db/schema.sql` followed by `packages/db/seed.sql` in your Postgres SQL editor.
4. **Run locally**:
   ```bash
   npm run dev:web      # Next.js Admin + API at http://localhost:3000
   npm run dev:mobile   # Expo mobile dev server (iOS / Android)
   ```

## Low-Cost Production Stack (~$0–$15/mo)
- **Web & Admin API**: Vercel (reuse existing `loopfi.vc` account → `app.loopfi.vc` / `admin.loopfi.vc`)
- **Database**: Supabase or Neon free-tier PostgreSQL
- **Storage**: Cloudflare R2 (10 GB free, zero egress)
- **Email & Wave Blasts**: **Zoho Workplace SMTP** (`$0` extra, existing account) for transactional & early blasts; switchable to **AWS SES** (`$0.10` per 1,000 emails) for large Wave 1/Wave 2 blasts
- **Mobile Builds & OTA**: Expo EAS free tier
- **Payments**: PayVela (`https://apidocs.payvela.com/`) primary, Stripe fallback
- **E-Sign**: Documenso (Community Edition Docker container or free cloud tier)
