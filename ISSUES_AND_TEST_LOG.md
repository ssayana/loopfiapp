# LoopFIApp — Test Results, Issue Tracker & Approval Log

Last verified: **2026-12-25** • Branch: `main` • Stack: **Expo SDK 52 + Next.js 15.5 + Unified React 18.3.1**

---

## 1. Automated Verification Summary

| Check | Result | Notes |
| :--- | :---: | :--- |
| **Typecheck (`npm run typecheck`)** | **PASS (7/7)** | All 7 workspace packages compile cleanly in ~1.3s |
| **Production Build (`npm run build`)** | **PASS (33 routes)** | All 30 static pages + dynamic API routes compiled cleanly in 8.4s |
| **End-to-End SSR + API Flow Tests** | **PASS (27/27)** | Tested against live `next start` production server |

### Verified Flows (27/27 Passed)
- **SSR Pages (9/9)**: `/`, `/onboarding`, `/deals`, `/deals/aura-health`, `/portfolio`, `/founder`, `/admin`, `/copilot`, `/pricing` (`200 OK`)
- **Phase 1**: SDUI onboarding config (`5 steps`, `enableKyc=false`), Zip lookup (`30301 → Atlanta, GA`), weak password rejected (`400`), strong password created (`201 HIGH`), login (`200 → /deals`), non-accredited blocked (`403` empathetic SEC notice), accredited self-attestation allowed (`200`), free email (`gmail.com`) rejected on business bio (`400`)
- **Phase 2**: Live deals (`3`), Basic vs Premium deal detail gating, roster privacy (`NAME_ONLY` masks role/focus/amount), Documenso SAFE signing session (`DOCUMENSO`)
- **Phase 3**: Founder investor discovery (`email`/`phone`/`fullAddress` masked), Admin countries sorted A→Z (`Australia` first), Wave Email Blast (`409` if Wave 2 attempted before Wave 1; `W1 → W2` skips `42` duplicates)
- **Phase 4**: Copilot RBAC (`ddScore=null` + upsell on `BASIC`, `A-` on `PREMIUM`), PayVela subscription checkout (`$199.90/yr`, 2 months free), Referrals (`4/5` toward Gold)

---

## 2. Issues Found & Fixed During Phase 4 Testing

| ID | Severity | Issue | Resolution | Status |
| :--- | :---: | :--- | :--- | :---: |
| **ISS-001** | High | `next build` failed prerendering `/404` & `/500` with `TypeError: Cannot read properties of null (reading 'useContext')` | Root hoisted `react@18.3.1` (from Expo 52) conflicted with nested `apps/web/node_modules/react@19.3.1`. Unified `apps/web` to `react@18.3.1` and regenerated `package-lock.json`. | **FIXED** |
| **ISS-002** | Low | `node` / `npm` not on default non-interactive PATH | Installed via Homebrew at `/opt/homebrew/bin`; export `PATH="/opt/homebrew/bin:$PATH"` if needed. | **NOTED** |

---

## 3. Open Items & Approvals Needed for Live Production

| ID | Priority | Item | Approval / Action Needed |
| :--- | :---: | :--- | :--- |
| **OPEN-001** | Blocker (Deploy) | **Vercel Deployment (`app.loopfi.vc`)** | `vercel` CLI is not installed on this Mac. Either import `https://github.com/ssayana/loopfiapp` in your **Vercel Dashboard** (Root Directory: `apps/web`), or approve installing `vercel` CLI and signing in via `vercel login`. |
| **OPEN-002** | Blocker (Data) | **Replace in-memory store with Supabase / Neon Postgres** | Provision free-tier Postgres from Vercel Marketplace, set `DATABASE_URL`, and run `packages/db/schema.sql` + `seed.sql`. |
| **OPEN-003** | High (Security) | **Admin Route RBAC & Session Middleware** | Add JWT/session cookie check guarding `/admin` and `/api/admin/**`, `/api/settings` (`PUT`), and `/api/email-blasts`. |
| **OPEN-004** | High (Payments) | **PayVela Sandbox Keys & Webhook HMAC** | Provide `PAYVELA_API_TOKEN` & `PAYVELA_MERCHANT_ID` from `https://apidocs.payvela.com/` (plus fallback `STRIPE_SECRET_KEY`). Add signature verification on `/api/payments/webhook`. |
| **OPEN-005** | Medium (Auth) | **Google & LinkedIn OAuth Credentials** | Supply `GOOGLE_CLIENT_ID/SECRET` and `LINKEDIN_CLIENT_ID/SECRET` for live Phase 1 social sign-in. |
| **OPEN-006** | Medium (Email) | **Zoho Workplace SMTP App Password** | Set `ZOHO_SMTP_APP_PASSWORD` for `deals@loopfi.vc` (and later flip `EMAIL_PROVIDER=SES` for large blasts). |
| **OPEN-007** | Medium (E-Sign) | **Documenso API Key** | Provide `DOCUMENSO_API_KEY` (Cloud free tier or self-hosted Docker container) for real SAFE/CCPS PDFs. |
| **OPEN-008** | Low (Deps) | **`npm audit` & `@next/swc` warning** | `npm install` reported 26 transitive audit notices (mostly Expo/Metro dev deps) and Next.js noted missing optional lockfile swc entries. Review before public launch. |
