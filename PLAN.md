<!-- ========================================================================= -->
<!-- KKGS DUKAAN :: MASTER EXECUTION PLAN (plan.md)                            -->
<!-- Scope: Bootstrap Runbook, Free-Tier Setup, AGENTS.md Rules,               -->
<!--        P0–P15 Vertical-Slice Roadmap, Gate Criteria & task.md Checklist   -->
<!-- Status: Patches 1–3 Merged | Zero-Card Free-Tier Policy Enforced          -->
<!-- ========================================================================= -->

# KKGS DUKAAN — PHASED EXECUTION & ENGINEERING PLAN

---

## 1. DAY-ZERO BOOTSTRAP & FREE-TIER SETUP RUNBOOK

### 1.1 Repository Bootstrap (Windows Git Bash + PowerShell)

Execute from your projects root directory to create a clean-room monorepo:

```bash
# 1. Preserve any older attempt and initialize fresh workspace
mv kkgs kkgs-old 2>/dev/null || true
mkdir dukaan && cd dukaan

# 2. Scaffold monorepo structure
mkdir -p apps \
  packages/contracts/src \
  packages/db/prisma packages/db/src \
  packages/domain/src \
  packages/tokens/i18n packages/tokens/sprites packages/tokens/ascii \
  packages/ui/src \
  packages/config \
  android \
  docs/spec docs/contracts docs/runbooks docs/legal docs/reports

# 3. Clone clean-room base templates (strip git history immediately)
git clone --depth 1 [https://github.com/Kiranism/next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter) apps/web
git clone --depth 1 [https://github.com/NextJSTemplates/startup-nextjs](https://github.com/NextJSTemplates/startup-nextjs) apps/landing
rm -rf apps/web/.git apps/landing/.git

# 4. Initialize fresh Git repo
git init
```

After placing `pnpm-workspace.yaml`, `turbo.json`, and root `package.json` in `dukaan/`:

```powershell
cd dukaan
pnpm install
```

### 1.2 Zero-Card Free-Tier Account Matrix

Create accounts strictly in this order. If any service prompts for a credit or debit card at signup, STOP and use the listed card-free alternative behind the same provider interface.

| Capability             | Primary Free Provider                     | Card Required? | Fallback / Notes                                                                                                               |
| ---------------------- | ----------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Git Hosting & CI       | GitHub Free                               | No             | GitHub Actions free minutes cover PR checks.                                                                                   |
| PostgreSQL DB          | Neon Free Tier                            | No             | Enable `pg_trgm`. Copy pooled `DATABASE_URL` and direct `DIRECT_URL`. Use Neon branches for Staging & Integration tests.       |
| Authentication         | Clerk Free Tier                           | No             | Enable Google, Email + Password, Email OTP Code. Build 100% custom screens. Wrap in `AuthAdapter` (Auth.js drop-in ready).     |
| Transactional Email    | Resend Free Tier                          | No             | Receipts, statements, owner digests, admin alerts. Add domain DNS records or use sandbox during P0.                            |
| Object / Media Storage | Vercel Blob Free OR Supabase Storage Free | No             | **NEVER use Cloudflare R2** (requires card). Behind `StorageProvider`. Local filesystem driver in dev.                         |
| Cache & Rate Limits    | Upstash Redis Free                        | No             | Automatic Postgres `RateLimitBucket` table fallback when unset or offline.                                                     |
| 15-Min Cron Scheduler  | cron-job.org Free OR Upstash QStash Free  | No             | Calls `POST /api/cron/*` with `Authorization: Bearer $CRON_SECRET`. (Vercel Hobby cron is daily-only.)                         |
| Web Hosting            | Vercel Hobby / Netlify / Cloudflare Pages | No             | Keep codebase 100% portable (no Vercel-only runtime APIs). Review Vercel Hobby commercial terms before production shop launch. |
| Error Monitoring       | Sentry Free Tier                          | No             | Scrub all PII before event send (`beforeSend` hook).                                                                           |
| Web Push               | Self-generated VAPID keys (`web-push`)    | No             | Zero external paid push vendor.                                                                                                |
| Android APK            | Bubblewrap TWA CLI (Open Source)          | No             | Hosted directly on `apps/landing/public/downloads/` with SHA-256 checksum (no paid Google Play fee).                           |

### 1.3 Phased `.env.local` Activation

Do not block early phases on late-phase keys:

- **P0–P1:** `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_STOREFRONT_URL`, `ENCRYPTION_KEY`, `RECEIPT_TOKEN_SECRET`.
- **P2–P4:** Add `STORAGE_PROVIDER` + Blob/Supabase keys, `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`.
- **P5–P9:** Add `CRON_SECRET`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `UPSTASH_REDIS_*` (optional), `RESEND_WEBHOOK_SECRET`.
- **P12–P15:** Add `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, `QSTASH_*` (optional).

---

## 2. MONOREPO WORKSPACE & QUALITY COMMANDS

### 2.1 Root `package.json` Mandatory Scripts

Every agent MUST keep all of these scripts passing on every commit:

```json
{
  "name": "dukaan",
  "private": true,
  "packageManager": "pnpm@9.15.0",
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "typecheck": "turbo run typecheck",
    "lint": "turbo run lint",
    "test": "turbo run test",
    "test:domain": "pnpm --filter @dukaan/domain test",
    "test:integration": "pnpm --filter @dukaan/db test:integration",
    "e2e": "pnpm --filter @dukaan/web e2e",
    "e2e:smoke": "pnpm --filter @dukaan/web e2e:smoke",
    "a11y": "pnpm --filter @dukaan/web a11y",
    "contrast:check": "pnpm --filter @dukaan/tokens contrast:check",
    "i18n:check": "pnpm --filter @dukaan/tokens i18n:check",
    "license:check": "node scripts/check-licenses.mjs",
    "db:generate": "pnpm --filter @dukaan/db prisma:generate",
    "db:migrate": "pnpm --filter @dukaan/db prisma:migrate",
    "db:seed": "pnpm --filter @dukaan/db seed"
  }
}
```

### 2.2 Automated Architectural Guardrails (ESLint + Custom Scripts)

Configure these checks in `packages/config/eslint/` during P0 so violations fail CI immediately:

1. **Pure Domain Isolation:** `packages/domain` forbids importing `next`, `react`, `@prisma/client`, `@clerk/*`, or `fs`/`http`.
2. **Raw SQL Containment:** `$queryRaw` and `$executeRaw` forbidden outside `packages/db/src/`.
3. **Zero Hardcoded Strings / Emojis:** Custom lint rule flags Unicode emoji ranges in UI/copy/templates and flags missing keys between `en.json` and `ur.json` (`pnpm i18n:check`).
4. **No Floating-Point Money:** Code review + domain lint forbids `parseFloat` / `Number.toFixed` inside `packages/domain/src/`.
5. **Rectangular ASCII Check:** Unit test asserts every line of every ASCII art fixture in `packages/tokens/ascii/` has identical character length.
6. **SPDX License & Secret Gate:** `gitleaks` pre-commit + CI step + `scripts/check-licenses.mjs` matching `docs/THIRD_PARTY_NOTICES.md`.

---

## 3. EMBEDDED `AGENTS.md` (COPY TO REPO ROOT)

```markdown
# AGENTS.md: Operating Rules for Building KKGS Dukaan

You are building KKGS Dukaan as specified in `prompt.md`, `plan.md`, `animations.md`, and `docs/spec/`. Follow these rules strictly every session.

## Session Startup Protocol

1. Read `plan.md` and `docs/spec/task.md` to confirm the active phase and remaining checklist items.
2. Read ONLY the specification sections for the active phase plus Core Architecture, Data Model, Roles/Rules, Design System, and `animations.md` (when building UI).
3. Never start Phase N+1 until Phase N's Gate Checks pass with recorded evidence in `docs/reports/phase-N.md`.

## Vertical Slice Execution Loop

Work inside each phase in small, complete vertical slices:

1. Write a 5-line slice plan in `docs/reports/phase-N.md`.
2. Prisma schema + forward-only migration (if needed).
3. Zod contracts in `packages/contracts`.
4. Pure deterministic logic in `packages/domain` + Vitest unit & `fast-check` property tests (`>= 95%` coverage).
5. Scoped DB queries + server actions/routes with auth, capability check, idempotency, `AuditLog`, and `OutboxEvent`.
6. UI components & pages using `packages/ui` tokens, `animations.md` specs, all 5 states (Loading, Empty, Error, Offline, Permission Denied), and `en.json` + `ur.json` keys.
7. Run verification suite (`typecheck`, `lint`, `test:domain`, `test`, `build`, `e2e`, `a11y`).
8. Capture screenshots at `1440px` and `390px` in English (LTR) and Urdu (RTL) into `docs/reports/screenshots/phase-N/`.
9. Tick items in `docs/spec/task.md` ONLY with links to test output and screenshot paths.

## Hard Non-Negotiables

- Shop/product name comes from Shop settings — NEVER hard-coded.
- Money is integer paisa; quantities are integer thousandths; rates are integer basis points.
- Server is sole authority on prices, totals, stock, credit, permissions, and transitions.
- Every query passes through `createScopedDb({ shopId, actor })` using session-derived scope.
- `LedgerEntry`, `StockMovement`, `CashEntry`, `AuditLog`, `AdminAuditLog`, `OrderStatusHistory` are append-only and hash-chained.
- Every retryable mutation carries `idempotencyKey`.
- Zero fake data outside `isSample: true` dev seed (with visible `SampleDataBanner`).
- Zero emojis; functional icons via `lucide-react` (`strokeWidth=1.75`); art via `<PixelSprite>` / `<AsciiArt>`.
- Zero unlicensed third-party logos; plain text names only.
- Light mode only ("Paper, Pine & Pixels") — NO dark mode.
- Free-of-cost, zero-card services ONLY (no Cloudflare R2).
- Zero silent scope cuts: log any ambiguity or conflict in `docs/reports/questions.md` with a proposed solution and wait or document clearly.

## Reporting Format

At the end of every slice/phase, report concisely:

1. What exists now (files/routes/tests created).
2. Proven evidence (exact command results + screenshot paths).
3. What is missing or deferred.
4. Active risks or open questions.
   Never claim something works without running the command and reading the output.
```

---

## 4. COMPLETE PHASE-BY-PHASE EXECUTION ROADMAP (`P0`–`P15`)

### PHASE P0 — Foundation, Design System Skeleton & CI Pipeline

**Objective:** Clean monorepo, stripped templates, strict tokens & typography, scoped DB engine, Clerk custom auth shell, i18n/RTL engine, Living Design System Gallery, and green CI/preview deployment.

**Vertical Slices:**

1. **P0.1 Workspace & Template Scrub:** Configure `pnpm-workspace.yaml`, `turbo.json`, `packages/config` (ESLint/TS/Tailwind v4). Delete all demo routes, demo mock arrays, dark-mode toggles, and stock styling from `apps/web` and `apps/landing`. Record template licenses in `docs/THIRD_PARTY_NOTICES.md`.
2. **P0.2 Tokens, Fonts, Sprites & i18n (`packages/tokens`):** Implement `theme.css` mapped to shadcn variables; self-host `Bricolage Grotesque`, `Onest`, `Pixelify Sans`, `JetBrains Mono`, `Noto Nastaliq Urdu`, `Noto Naskh Arabic` via `next/font`; author initial 12 pixel sprites + 5 ASCII art blocks (404, 500, offline, maintenance, preloader); implement `en.json` + `ur.json` loader with `<html dir="ltr|rtl">` switcher and `pnpm contrast:check` + `pnpm i18n:check`.
3. **P0.3 Contracts & Core Domain Math (`packages/contracts`, `packages/domain`):** Implement `Money` integer paisa math, rounding rules, quantity thousandths formatter, PK phone normalizer, Urdu/Roman Urdu search normalizer, canonical `SHA-256` hash-chain serializer, and `ApiResult` contract. Achieve `>= 95%` domain coverage.
4. **P0.4 Database & Scoped Client (`packages/db`):** Prisma schema for Group A (`Shop`, `User`, `Membership`, `Device`, `Consent`, `DeletionRequest`, `AuditLog`, `FeatureFlag`, `Setting`, `FileAsset`, `Sequence`, `ReceiptSeries`, `OutboxEvent`, `IdempotencyKey`, `SyncMutation`, `SyncCursor`, `RateLimitBucket`) + Group B (`Party`, `Address`, `Household`, `HouseholdMember`, `Guarantor`). Enable `pg_trgm`. Implement `createScopedDb()` with append-only guard and cross-shop tenancy integration tests.
5. **P0.5 Auth Skeleton & Custom Auth Screens (`apps/web/(auth)`):** Implement `AuthAdapter` over Clerk Free Tier + custom styled Sign-In, Sign-Up, Email OTP verification, and Counter PIN Lock pages with full `animations.md` choreography (Paper-Pine background shader, sending OTP, verify OTP animations).
6. **P0.6 Core UI Package & Design System Gallery (`packages/ui`, `/admin/design-system`):** Build foundational actions, inputs, data display, overlays, 5-state wrappers (`Loading`, `Empty`, `Error`, `Offline`, `Denied`), Motion provider (`Full|Reduced|Off` + `Ctrl+Shift+M` debug panel + low-end detector), `<PixelSprite>`, `<AsciiArt>`, and render the live Gallery at `/admin/design-system`.
7. **P0.7 Health, Providers & CI:** Implement `/api/health`, `StorageProvider` (Vercel Blob/Supabase/Local), `EmailProvider` (Resend/Fake), GitHub Actions PR workflow (`gitleaks`, `license:check`, `typecheck`, `lint`, `test:domain`, `build`, `e2e:smoke`, `a11y`), and verify preview deploy.

**Phase P0 Gate Check:**

- Both `apps/web` and `apps/landing` build cleanly and preview deploy succeeds.
- `/api/health` returns `200 OK` verifying live Neon DB latency.
- Tenancy tests prove zero cross-shop reads on all P0 tables.
- `/admin/design-system` passes WCAG AA contrast check, `axe` zero violations, and 8-viewport LTR/RTL overflow tests (`320–1536px`).
- `docs/reports/phase-0.md` written with 1440px & 390px EN/UR screenshots.

---

### PHASE P1 — Identity, RBAC Engine, Shop Setup & App Shells

**Objective:** Role-based sign-in routing, full Owner Onboarding Wizard, staff invitations, counter device registration with PIN login + kiosk lock, and complete server-side capability enforcement.

**Vertical Slices:**

1. **P1.1 Clerk Webhook & Membership Sync:** Verified Svix webhook (`/api/webhooks/clerk`) mirroring `User` records idempotently; session resolver hydrating `ActorContext` (role, capabilities, overrides, party/rider/staff IDs).
2. **P1.2 Capability & Policy Engine (`packages/domain/src/policies/`):** Implement full RBAC permission matrix from Part 1 Section 6.2, per-member `capabilitiesOverride`, and named policy limit evaluators (`maxDiscountPct`, `maxCreditOverridePaisa`, `maxReversalPaisa`, etc.) with 100% unit test coverage.
3. **P1.3 Sign-In Routing & Multi-Surface Shells:** Implement post-login router (`/app`, `/counter`, `/pack`, `/rider`, `/me/work`, `/me`, `/admin`), responsive navigation chrome (`248px` sidebar / `72px` rail / mobile bottom tabs + `More` sheet with up to 8 pinned routes), Top Bar with Shop Status/SyncPill/Notification Drawer/Command Palette (`Ctrl+K`), surface switcher, and URL-preserved back navigation.
4. **P1.4 Owner Onboarding Wizard:** Multi-step resumable wizard: Shop Profile (EN/UR name, slug, phone, address, cutoff) -> Hours & Holidays -> Payment Methods (plain-text wallet/bank/Raast details) -> Receipt Profile -> Tax & Rounding -> Delivery Zones stub -> First Staff Invite -> Counter Device registration -> Completion Checklist with pixel badges.
5. **P1.5 Staff Invites, PIN Auth & Kiosk Lock:** Invite staff by email/phone -> role assignment -> set hashed 4–6 digit PIN (`argon2id`/`scrypt`) -> `/counter/lock` PIN Pad with 5-attempt 5-minute lockout + owner alert -> `Device.kioskLocked` route guard requiring `OWNER` PIN to exit `/counter`.
6. **P1.6 Settings & Sample Data Mode:** Implement `/app/settings/*` (Shop, Holidays, Taxes, Receipts, Payments, Roles, Devices, Display, Security, Features) + `isSample: true` seed loader/purger with persistent `SampleDataBanner`.

**Phase P1 Gate Check:**

- Owner creates a shop via wizard, invites Cashier/Packer/Rider/Accountant, registers Counter Device `C1`, and verifies role-specific routing.
- Automated RBAC integration suite tests every role against unauthorized actions and verifies `403`/`404` + `AuditLog` entries.
- Counter kiosk lock cannot be escaped without `OWNER` PIN; 5 bad PINs trigger 5m lockout.
- `docs/reports/phase-1.md` written with EN/UR screenshots.

---

### PHASE P2 — Unified Catalog & Inventory Engine

**Objective:** One catalog and one append-only stock ledger supporting multi-pack items, loose-weight sales, shop-defined local units, pricing precedence, promotions, bundles, FEFO batches, stock counts, repacking, and printable shelf QR labels.

**Vertical Slices:**

1. **P2.1 Schema & Domain Math:** Add Prisma Group C & D tables (`Category`, `Brand`, `Unit`, `UnitConversion`, `Item`, `ItemPack`, `Barcode`, `PriceList`, `Price`, `PriceHistory`, `Promotion`, `Bundle`, `CatalogVersion`, `StockLocation`, `StockBatch`, `StockMovement`, `StockLevel`, `StockReservation`, `StockCount`, `StockAdjustment`, `Conversion`, `CostingState`, `StockNotifyRequest`). Implement pure domain modules: rational unit conversions + cycle detector, weighted average & FIFO costing, FEFO batch picker, bundle stock explosion, pricing precedence engine, reorder math, Roman Urdu/Urdu search index normalizer.
2. **P2.2 Catalog CRUD, Quick Add & Categories/Units:** Build `/app/catalog`, 6-tab Item Editor/Wizard, Quick Add modal (`needsDetails`), `/app/catalog/categories`, `/app/catalog/brands`, `/app/catalog/units` (with guided local weight setup for `seer`/`maund`/`bori` and conversion calculator).
3. **P2.3 Pricing, Bulk Updates, Promotions & Bundles:** Build `/app/catalog/price-lists` (including Bulk Price Update preview wizard with margin guards & `PriceHistory`), `/app/catalog/promotions` (with conflict checker & live Price Simulator), `/app/catalog/bundles`.
4. **P2.4 Inventory Movements, Batches, Adjustments & Repacking:** Build `/app/inventory`, `/app/inventory/movements` (with `"Verify chain"`), `/app/inventory/batches` (FEFO & expiry status pills), `/app/inventory/adjustments` (approval thresholds), `/app/inventory/repack` (bori-to-pack conversion with wastage cost spread), `/app/inventory/locations` & transfers, Reservations monitor + expiry cleanup job.
5. **P2.5 Stock Counts (Live-Sales Safe), Import & Labels (`S06`):** Build `/app/inventory/counts` (Full & Cycle, Blind/Visible, timestamp-frozen variance approval), CSV/Excel Catalog & Opening Stock Import wizard with 24-hour audited Undo, `/app/catalog/labels` (A4 24/40-up + thermal 40x30mm + Shelf QR + internal Code128 + scanner test sheet), `/app/inventory/reorder`, `/app/inventory/dead-stock` (`S32`).
6. **P2.6 Catalog Delta Sync API:** `GET /api/catalog/delta?sinceVersion=N` bumped atomically on every catalog write.

**Phase P2 Gate Check:**

- `fast-check` property test proves `StockLevel === SUM(StockMovement)` (`I2`) and hash chain intact across 500 random purchases/sales/returns/adjustments/repacks/transfers.
- Loose-weight (`250g` from `kg`) and multi-pack (`1kg` + `5kg` sharing stock) tests pass; Roman Urdu/Urdu search returns identical items in `< 150ms` over 20k items.
- Stock count during active sales preserves post-count sales accurately.
- `docs/reports/phase-2.md` written with EN/UR screenshots & printed label PDF sample.

---

### PHASE P3 — Counter POS, Drawer Sessions, Queue & Gapless Receipts

**Objective:** Ultra-fast, offline-capable Counter POS with barcode scanning, amount-based loose math (`Rs ka maal`), split payments, holds, returns/exchanges, denomination drawer sessions, queue tokens, and per-device gapless receipt series.

**Vertical Slices:**

1. **P3.1 Schema & Domain Math:** Add Prisma Order/Payment/Receipt/Drawer/Queue/HeldCart tables + Patch 1 `ReceiptSeries` block allocator. Implement pure domain modules: `amountToQty`, cart total/rounding/tax, split payment & change math, 5-minute void reversal math, return refund math, drawer expected cash (`I6`).
2. **P3.2 Local IndexedDB Counter Engine:** Implement `dukaan-offline-v1` IndexedDB store (`items`, `packs`, `prices`, `promotions`, `customers`, `activeCart`, `heldCarts`, `mutationQueue`, `printQueue`, `receiptSeriesBlock`) with write-failure blocking guard and sub-50ms local cart operations.
3. **P3.3 Counter Sale Surface (`/counter`):** Full-bleed 2-pane landscape + portrait bottom-sheet layout, keyboard-wedge + camera barcode scanner, quantity shorthand (`12*eggs`), Favorites/Recent/Categories tabs, loose-item keypad with `By Weight` / `By Amount (Rs)` toggle, Customer Attach (`F2`) with live repricing, Hold/Resume (`F3`/`F4`), Idle Rates screen, all hotkeys (`F1–F10`, `Ctrl+Z`, `Ctrl+P`).
4. **P3.4 Payment Flow, Split Pay & 5-Min Void:** Cash tendered keypad (`Exact, 50..5000`), Khata credit check + Manager PIN override, Wallet/Bank (`VERIFIED` immediately by default + `"Verify later"` toggle), Split Pay with 1-tap `"Rest on Khata"`, Deliver-from-Counter toggle, post-sale completion screen (auto-print, default-ON WhatsApp receipt link, email, 5-min void).
5. **P3.5 Returns, Exchanges, Queue & Drawer Sessions:** Build `/counter/returns` (receipt scan/search, condition -> `RETURN_IN`/`DAMAGE`/`EXPIRED`, exchange net flow), `/counter/queue` + `/counter/queue/display` wall screen + pickup shelf bin handover (`S07`), `/counter/drawer` (PKR denomination open/pay-in/pay-out/drop/no-sale/close Z-summary + cashier-to-cashier handover `S17`).
6. **P3.6 Unified Receipt & Print Engine:** Build `58mm`, `80mm`, `A5` Digital Bill Book (`S28`), and Digital Receipt `/r/[token]` templates with Urdu Canvas/Chromium rasterization, `"COPY"` reprint audit, provisional offline numbering & sync renumbering, and anti-fraud shift threshold alerts.

**Phase P3 Gate Check:**

- All 30 Counter edge cases pass automated tests; `I2`, `I3`, `I4`, `I6`, `I7` verified by property tests.
- Benchmark proves `< 50ms` add-to-cart and `< 150ms` local search with 20,000 cached items.
- Full simulated day of mixed sales (cash, khata, wallet, split, returns, voids) closes drawer with exact expected cash match.
- `docs/reports/phase-3.md` written with EN/UR screenshots & thermal/A5 receipt samples.

---

### PHASE P4 — Khata (Ledger, Credit, Installments, Disputes & Recovery)

**Objective:** Complete append-only, hash-chained receivable & payable ledger with payment allocation, ageing/chase list, promises, installment plans, disputes, statements, Time Machine (`S12`), Guardrails (`S11`), and paper register import with 24h undo.

**Vertical Slices:**

1. **P4.1 Schema & Domain Math:** Add Prisma Group F tables (`LedgerEntry`, `PaymentAllocation`, `PartyBalance`, `InstallmentPlan`, `Installment`, `PromiseToPay`, `Dispute`, `WriteOff`, `Statement`, `KhataPause`, `CreditLimitChange`, `TrustSnapshot`, `ImportJob`). Implement pure domain modules: `computePartyBalance`, `allocatePayment` (oldest-first + installment cascade), `evaluateCreditCheck`, `computeAgeingBuckets`, `computeChasePriorityScore`, `computeGuardrailSuggestion` (strict behavioral allowlist), `computeLedgerHash` & `verifyHashChain`.
2. **P4.2 Khata Home & Party Management (`/app/khata`, `/app/khata/[partyId]`):** Split-view master/detail on desktop, 4-tile summary strip, fuzzy search, Add/Edit Party sheet (duplicate detection, opening balance entry, `REFERENCE_ONLY` guarantor, versioned consents), 8-tab Party Profile with `<PaidStamp />` zero-balance celebration.
3. **P4.3 Udhaar, Payment, Reversal, Waiver, Write-Off & Merge:** Fast `< 10s` Add Udhaar sheet (live preview, 2-min duplicate guard, back-dating limit + reason, PIN credit override), Add Payment sheet (overpayment advance prompt, manual/auto allocation), Reversal/Waiver/Write-Off (`ConfirmHold`), append-only Merge Parties, Archive/Block rules.
4. **P4.4 Disputes, Promises, Installments & Pause:** Build `/app/khata/disputes` (3-day SLA, adjust/reject, reminder pause), `/app/khata/promises` (4-column board + nightly missed-promise job), Installment Plan wizard & revisions, `KhataPause` (`S24`).
5. **P4.5 Ageing Chase List, Statements, Time Machine (`S12`) & Import:** Build `/app/khata/ageing` (5 buckets + prioritized Top 25 Chase List with `"Why first?"` explainer), A4 PDF & WhatsApp PNG Statements (with English/Urdu words + hash verification), Time Machine date-compare & `"Verify chain"`, and 5-step CSV/Excel Register Import wizard (`/app/khata/import`) with 24-hour audited Undo.

**Phase P4 Gate Check:**

- All 30 Khata edge cases pass automated tests; `fast-check` proves `I1` (`PartyBalance === SUM(LedgerEntry)`) and hash chain verification across random sequences including merges and reversals.
- Guardrail unit test proves zero demographic/identity/mohalla attributes can ever enter feature vector.
- Home tile, Khata summary, Party Profile, and PDF Statement totals reconcile to the exact paisa.
- `docs/reports/phase-4.md` written with EN/UR screenshots & statement PDF sample.

---

### PHASE P5 — Online Storefront & Private Customer Portal

**Objective:** Fast, mobile-first public storefront (`/s/[slug]`) with guest COD checkout, manual wallet/bank proof upload, private customer account (`/me`), staff-approved Khata Mirror (`S14`), Rashan Lists (`S01`), and Household permissions (`S25`).

**Vertical Slices:**

1. **P5.1 Storefront Catalog & SEO (`/s/[slug]`, `/c/[category]`, `/i/[item]`, `/info`):** Server-rendered SEO pages (JSON-LD, dynamic OG image, sitemap), Quiet Shop Mode (`S27`), Today's Rates Board (`S05`), Shelf QR (`S06`) handler, normalized EN/UR/Roman Urdu search, `"Can't find it?"` request form, `"Notify me when back"`, offline IndexedDB browse cache.
2. **P5.2 Cart & One-Page Checkout (`/s/[slug]/cart`, `/s/[slug]/checkout`):** Guest + Account cart merge, min-order helper, honest free-delivery progress bar, mohalla zone picker (+ `"My area is not listed"`), live slot capacity picker, payment methods (COD with cap/risk rules, Khata credit, plain-text wallet/bank/Raast proof upload), substitution policy selector, price/stock diff gate at submit, idempotent placement, zero-tracker rate limits & honeypot.
3. **P5.3 Customer Account, Staff-Approved Linking & Khata Mirror (`/me`, `/me/khata`):** Anti-takeover staff approval queue for linking new accounts to existing `Party` records; `/me` home; `/me/khata` (`S14`) with Confirm, Dispute, Pay (submit `PENDING` proof), Promise, Pause (`S24`), Statement download, and revocable expiring quick-view link.
4. **P5.4 Rashan Lists (`S01`), List From Photo (`S04`), Household (`S25`) & Privacy (`/me/*`):** Build `/me/lists` (price-change flags, price lock, schedule with 1-tap approval), photo attachment flow, `/me/household` (member caps, category allowlists, head approval flow), `/me/orders`, `/me/receipts`, `/me/addresses`, `/me/profile` (Customer QR), `/me/notifications` (Quiet Hours `S35`), `/me/privacy` (consents, self-service data export, deletion request with open-balance guard).

**Phase P5 Gate Check:**

- All 25 Storefront edge cases pass automated tests; strict `partyId` tenancy isolation proves zero cross-customer leaks.
- Guest places COD order end-to-end; signed-in linked customer places Khata order, confirms entries, submits payment proof, and approves Rashan list.
- Mobile Lighthouse Performance `>= 90`, Accessibility `100`, `130%` Android font scale zero overflow at `360px` EN/UR.
- `docs/reports/phase-5.md` written with EN/UR screenshots.

---

### PHASE P6 — Orders Board, Packer Surface, Delivery & Rider PWA

**Objective:** End-to-end fulfillment from online/WhatsApp/phone order placement through stockroom barcode packing, Substitution Chat (`S03`), delivery batching, one-handed Rider PWA (`/rider`), 4-digit Proof-of-Delivery (`S16`), and dual-signed COD Cash Handover (`S15`).

**Vertical Slices:**

1. **P6.1 Schema & Domain Math:** Add Prisma Group E/G fulfillment tables (`OrderEdit`, `Substitution`, `PickList`, `PickLine`, `Bag`, `Quote`, `GroupOrder`, `DeliveryZone`, `DeliverySlot`, `SlotBooking`, `RiderProfile`, `DeliveryBatch`, `DeliveryTask`, `DeliveryAttempt`, `RiderLocationShare`, `CashHandover`, `RiderEarning`, `RouteSheet`). Implement pure domain modules: `computeOrderTotals`, `exceedsPriceChangeTolerance`, `evaluateAutoAccept`, zero-cost `whatsapp-parser` (`S26`), substitution timeout matrix, zone fee/ETA window, auto-batching suggester, offline-safe 4-digit code verifier, COD reconciliation (`I5`), rider earnings math.
2. **P6.2 Order Board, Detail, Inbox (`S26`), Quotes (`S22`) & Group Orders (`S02`):** Build `/app/orders` (Kanban + keyboard move + Table toggle + adaptive polling + chime), `/app/orders/[id]` (7 tabs, proof verify, timeline, edits with optimistic concurrency), Staff Create Order, `/app/orders/inbox` (WhatsApp text parser with `High`/`Check`/`Not found` confirmation gate), `/app/orders/quotes`, `/app/growth/group-orders`, `/app/sales/returns`.
3. **P6.3 Packer Surface (`/pack`) & Substitution Chat (`S03`):** Shelf-ordered pick list, barcode scan verification + wrong-scan haptic buzz, loose weight entry + price tolerance approval trigger, 2-option substitution proposal -> live customer approval card + 10-min timeout cron, bag count + bag labels + pickup bin assignment, offline picking sync.
4. **P6.4 Delivery Management (`/app/delivery/*`):** Zones & mohalla alias tester, Weekly & Ramadan-aware Slots grid, Live Delivery Board + Auto-Batcher, Riders roster, Batches & A5 Route Sheets (`S23`) with mandatory bag-scan departure gate, Dual-signed COD Cash Handover (`S15`).
5. **P6.5 One-Handed Rider PWA (`/rider`) & Public Tracking (`/s/[slug]/track/[code]`):** `52px` sunlit UI, shift toggle, privacy-minimized task detail (full address after pickup), external map deep link, optional consented live share (auto-purged at delivery), 4-digit code verification (3 tries -> photo fallback + manager alert), COD collection & short-pay handling, fail reasons, `/rider/cash`, `/rider/earnings` (`S34`), customer tracking page with motorcycle sprite stepper.

**Phase P6 Gate Check:**

- All 25 Orders + 25 Delivery edge cases pass automated tests; `whatsapp-parser` scores `>= 90%` on 50-message Urdu/Roman Urdu fixture set.
- `fast-check` proves `I3`, `I5` (`SUM(CashCollection) === SUM(Handover) + cashInHand`) and zero double-assignment / zero oversell under concurrent checkout.
- Full E2E Journey `J3` passes: Online order -> Accept -> Pack with substitution -> Batch -> Rider delivers with 4-digit code & COD -> Dual-signed handover -> Stock, Cash, Order, and Rider Earnings match 100%.
- `docs/reports/phase-6.md` written with EN/UR screenshots (including 360px Rider & Packer views).

---

### PHASE P7 — Staff, Attendance, Leave, Payroll & Checklists

**Objective:** Privacy-first geofenced/PIN attendance, weekly rosters, leave/holiday calendars, integer-paisa multi-scheme payroll with PDF payslips, shift handovers, and photo-proof checklists (`S18`).

**Vertical Slices:**

1. **P7.1 Schema & Domain Math:** Add Prisma Group H tables (`StaffProfile`, `ShiftTemplate`, `Shift`, `AttendanceRecord`, `Break`, `LeaveRequest`, `HolidayCalendar`, `Holiday`, `Advance`, `Deduction`, `PayrollRun`, `Payslip`, `ChecklistTemplate`, `TaskAssignment`, `TaskCompletion`, `ShiftHandover`). Implement pure domain modules: Haversine geofence distance, shift late/worked/overtime math (midnight-safe), leave accrual/balances, integer-halves payroll engine across all 5 `PayType`s + proration + capped advance recovery.
2. **P7.2 Staff Work App (`/me/work/*`):** 2-tap Check-In/Check-Out (first-use location consent modal, forgiving `"Outside shop"` review flag, offline support), Break toggle, `/me/work/tasks` (`ChecklistRunner` with 30-day expiring photos), `/me/work/leave`, `/me/work/attendance` (correction requests), `/me/work/payslips` (transparent math + advances), `/me/work/handover` (`S17`).
3. **P7.3 Manager People Hub (`/app/people/*`):** Staff directory & profile (offboarding final settlement + optional non-punitive Scorecard `S33`), Attendance day table + heatmap + Corrections Inbox (preserving originals in `AuditLog`), Weekly Roster grid with conflict detection & coverage bar, Leave approval queue + Holiday Calendar, Tasks & photo review gallery.
4. **P7.4 Payroll Engine & Nightly Jobs (`/app/people/payroll`):** Draft preview with expandable per-employee math & exception warnings -> Owner Approve (locks immutable payslips) -> Mark Paid (`CashEntry OUT`) -> EN/UR PDF Payslips. Nightly cron auto-closes missing check-outs and marks `ABSENT` idempotently.

**Phase P7 Gate Check:**

- All 25 Staff/Payroll edge cases pass; `fast-check` verifies `SUM(Payslip.netPaisa) === PayrollRun.totalNetPaisa` and matches a hand-calculated 6-staff monthly spreadsheet (covering late, leave, holiday, overtime, advance cap, mid-month join, and rider per-delivery pay) to the exact paisa.
- Staff tenancy test proves workers see strictly their own pay and attendance records.
- `docs/reports/phase-7.md` written with EN/UR screenshots & PDF payslip sample.

---

### PHASE P8 — Procurement, Suppliers, Finance, Day-End & Committee

**Objective:** Close the financial loop with supplier POs, atomic goods receipts, landed cost spreading, supplier price memory (`S21`), multi-account cashbook, expenses, recurring bills, day-end closing, accountant exports, and isolated flagged Committee Manager (`S09`).

**Vertical Slices:**

1. **P8.1 Schema & Domain Math:** Add Prisma Group I tables (`CashAccount`, `CashEntry`, `Transfer`, `Expense`, `RecurringBill`, `PurchaseOrder`, `PurchaseOrderLine`, `GoodsReceipt`, `SupplierInvoice`, `SupplierPayment`, `SupplierPriceRecord`, `Committee*`). Implement pure domain modules: PO totals, largest-remainder landed cost allocator, supplier price-spike detector (`S21`), account balance & safe expected cash math, committee pot & seeded draw validator.
2. **P8.2 Suppliers, POs & Goods Receipts (`/app/money/suppliers`, `/app/money/purchases`):** Supplier profile with Price Memory tab (`S21`), PO builder (from Reorder Suggestions or manual) -> EN/UR PDF + `wa.me` send, Receive Goods (with or without PO, partial receipts, barcode scan, batch/expiry, landed cost, cost-diff reason -> atomic transaction updating stock + avg cost + supplier ledger/cash), Supplier Returns, Invoices & Bill Capture (`S29`), Supplier Payments.
3. **P8.3 Cashbook, Accounts, Transfers, Expenses & Bills (`/app/money/*`):** Hash-chained Cashbook, Multi-Account cards + Transfers (closing `S15` bank deposit chain) + Statement Reconciliation, Drawer Sessions viewer, `< 15s` Expense entry (approval thresholds), Recurring Bills with reminders & variable-amount payment.
4. **P8.4 Day-End Closing, Accountant Exports & Committee (`S09`):** `/app/money/dayend` (5-point pre-close checklist, safe cash reconciliation, locks `DailySnapshot`, EN/UR PDF report), Read-only Accountant export hub (strict column RBAC + informational-only tax disclaimer), Flagged `/app/money/committee` (isolated accounts, record-keeper disclaimer, auditable seeded draw, cycle matrix).

**Phase P8 Gate Check:**

- All 25 Procurement/Finance edge cases pass; `fast-check` proves supplier balances equal ledger sums, cash account balances equal `CashEntry` sums, largest-remainder landed cost conserves 100% of paisa, and all hash chains verify.
- Atomic Goods Receipt integration test proves rollback if any step fails.
- `docs/reports/phase-8.md` written with EN/UR screenshots & Day-End PDF sample.

---

### PHASE P9 — Communications, Polite Reminder Engine & Notifications

**Objective:** Deduplicated, consent-enforced, polite reminder planner running on free 15-minute cron, one-handed `wa.me` link queue, linted EN/Roman UR/UR templates, campaigns, and Web Push / Resend delivery telemetry.

**Vertical Slices:**

1. **P9.1 Schema & Domain Math:** Add Prisma Group J tables (`Notification`, `PushSubscription`, `MessageTemplate`, `ReminderPolicy`, `ReminderRule`, `ReminderJob`, `ReminderLog`, `Campaign`, `EmailSuppression`). Implement pure domain modules: 13-step skip-check cascade, `computeNextAllowedSendTime` (quiet hours, prayer windows, Jumma, Ramadan, holidays, customer `S35` override), template variable validator, EN/Roman UR/UR forbidden-phrase linter, `wa.me` link builder.
2. **P9.2 Cron Planner & Provider Layer:** Implement `/api/cron/reminders` (authenticated by `CRON_SECRET`, callable from free `cron-job.org` / QStash), `EmailProvider` (Resend + bounce webhook -> `EmailSuppression`), `PushProvider` (VAPID Web Push), `WhatsAppLinkProvider`, kill switches, per-shop 80% daily cap alerts, exponential backoff + dead-letter queue.
3. **P9.3 Comms Hub (`/app/comms/*`):** 6-tab Reminders Hub (`Today's Queue` one-handed `wa.me` stepper with `"Did you send it?"` logger, `"Dry Run Tomorrow"` simulator, `"Reach another way"` opted-out list), Template Editor (side-by-side tone guide + real-time linter + versioning), Consented Campaigns builder, Notification Center drawer sync.

**Phase P9 Gate Check:**

- All 20 Comms edge cases pass; `fast-check` proves zero duplicate `idempotencyKey`s and zero messages planned under any skip condition.
- 7-day simulated clock over 40 overdue parties proves Dry Run matches live run 1:1, zero quiet-hour sends, zero sends to opted-out/paused/disputed parties.
- `docs/reports/phase-9.md` written with EN/UR screenshots.

---

### PHASE P10 — Reports, Insights, Demand Sparks & Reconciliation

**Objective:** Complete Home Dashboard, all 10 report categories reconciling 1:1 with underlying ledgers, explainable Demand Sparks (`S20`) forecasting, Alerts engine, and automated nightly Invariant Reconciliation (`I1–I7`).

**Vertical Slices:**

1. **P10.1 Schema & Domain Math:** Add Prisma Group K analytics tables (`DailySnapshot`, `ReportSnapshot`, `ForecastRow`, `Alert`, `ExportJob`). Implement pure domain modules: all report aggregators, ABC classifier, recovery rate, zero-safe period comparison, `WMA_28D_SEASONAL` Demand Sparks forecaster (`S20`), invariant verifier (`I1–I7`).
2. **P10.2 Home Dashboard (`/app`) & Shop Pulse (`S31`):** 4 equal-height KPI tiles linking to reports, Top 5 Chase List, Today's Deliveries, Low/Expiring Stock, Attendance exceptions, Promises due today, Alerts strip, and privacy-safe Shop Pulse wall view.
3. **P10.3 10-Category Reports (`/app/reports`) & Async Exports:** Sales, Profit/Margin (cost RBAC), Khata, Inventory, Orders/Delivery, Cash/Drawers, Staff (pay RBAC), Procurement, Customers, and Reconciliation Report. Every chart has `"View as table"` toggle and `"Show rows behind this number"` drill-down. Cursor-streamed async `ExportJob` for large datasets.
4. **P10.4 Insights & Nightly Reconciliation Cron (`/app/insights`):** Demand Sparks 14-day view (`"Why am I seeing this?"`), Stockout Warnings, Margin Watch, Customer Signals, nightly `/api/cron/reconcile` alerting Owner & Admin on any invariant failure.

**Phase P10 Gate Check:**

- All 15 Reports edge cases pass; 90-day seeded dataset matches independent SQL verification to the exact paisa.
- Corrupting 1 ledger row in integration test causes Reconciliation Report to fail `I1` and identify exact offending row ID.
- RBAC export test proves stripped cost/pay/contact columns for restricted roles.
- `docs/reports/phase-10.md` written with EN/UR screenshots.

---

### PHASE P11 — Signature Features Rollout (`S01`–`S35`)

**Objective:** Complete, harden, and independently test every remaining signature feature in strict priority order behind individual `FeatureFlag`s (default `false`).

**Tiered Build Sequence:**

- **Tier 1 (Trust & Money Safety):** Verify & polish `S16` (POD Code), `S15` (Cash Handover Chain), `S08` (Load-Shedding Mode), `S12` (Khata Time Machine), `S14` (Hisaab Ka Aaina Mirror).
- **Tier 2 (Daily Ops & Storefront Pull):** Verify & polish `S03` (Substitution Chat), `S07` (Queue & Pickup Shelf), `S19` (Expiry Rescue flash-sale auto-expiry), `S31` (Shop Pulse), `S05` (Today's Rates Board PNG/A4 generator), `S06` (Versioned Shelf QR).
- **Tier 3 (Customer Retention):** Verify & polish `S01` (Rashan Planner + Price Lock), `S24` (Khata Pause), `S25` (Household Permissions), `S35` (Customer Quiet Hours), `S26` (WhatsApp Order Inbox), `S28` (Digital Bill Book A5).
- **Tier 4 (Ops Depth):** Build `S10` (Master Eid & Ramadan Mode with snapshot-and-restore), verify `S20` (Demand Sparks), `S21` (Supplier Price Memory), `S23` (Route Sheet), `S17` (Shift Handover), `S18` (Task Board 30-day photo purge), `S32` (Dead-Stock Radar), `S34` (Rider Earnings Mirror).
- **Tier 5 (Enhancements):** Build/verify `S02` (Mohalla Group Orders), `S04` (List From Photo), `S09` (Committee Manager), `S11` (Udhaar Guardrails), `S13` (Voice-First Shopkeeper Mode with first-use audio disclosure & 20-command Urdu/Roman Urdu parser fixture), `S22` (Event Quotes), `S27` (Quiet Shop Mode), `S29` (Supplier Bill Capture), `S33` (Non-Punitive Staff Scorecards).
- **Tier 6 (Legal-Gated):** Defer `S30` (Community Packs) unless explicit written legal sign-off is provided.

**Phase P11 Gate Check:**

- Every built `S01–S35` passes its individual acceptance test in Part 4 Section 19.2, toggles cleanly ON/OFF without breaking core flows, and works in EN (LTR) and UR (RTL).
- `docs/reports/phase-11.md` written with per-flag verification table & screenshots.

---

### PHASE P12 — Super Admin & Platform Operations (`/admin`)

**Objective:** Complete platform control panel with owner-approved expiring Support Access, free-tier cost/quota gauges, job dead-letter management, kill switches, and verified `AdminAuditLog` chain.

**Vertical Slices:**

1. **P12.1 Support Access Protocol & Admin Auth Guard:** 8-hour admin session + re-auth on destructive actions; `SupportAccess` request -> Shop Owner approval UI -> persistent `"Support viewing · Revoke"` banner -> automatic expiration -> `AdminAuditLog` hash chain.
2. **P12.2 All 13 Admin Screens:** Overview, Shops (suspend/restore), Users (force sign-out), Support, Flags & Kill Switches, Jobs & Dead-Letter retry, System Health, Messaging Telemetry, Compliance (deletion/export SLA + retention logs), Announcements, Audit Chain verifier, Free-Tier Cost Monitor (80% warnings), Finalized Design System Gallery.

**Phase P12 Gate Check:**

- Automated security tests prove `SUPER_ADMIN` receives `0` rows from every tenant table without active `SupportAccess` and loses access immediately upon expiry or owner revocation.
- `docs/reports/phase-12.md` written with EN/UR screenshots.

---

### PHASE P13 — Offline Sync Hardening, Multi-Surface PWA & Free Android TWA APK

**Objective:** Battle-test offline durability across Counter, Packer, Rider, Staff, and Storefront; ship hand-written Service Worker, 5 surface manifests, and free Bubblewrap TWA Android APK.

**Vertical Slices:**

1. **P13.1 Full Sync Worker & Chaos Resilience:** Multi-tab Web Locks + BroadcastChannel coordinator, FIFO batch upload (`POST /api/sync/batch`), poison-pill isolation to `NEEDS_ATTENTION`, master-data version merge UI, sign-out unsynced guard, remote device revocation wipe, storage quota 80% warning & safe cache eviction.
2. **P13.2 Hand-Written Service Worker & 5 Surface Manifests:** Precache shell + offline ASCII fallback page, LRU image cache (`<= 25 MB`), safe `UpdateBanner` (never reloads mid-sale), scoped manifests (`/manifest-app.json`, `/manifest-counter.json`, `/manifest-rider.json`, `/manifest-staff.json`, `/manifest-shop.json`), 2nd-visit `InstallPrompt` with iOS instructions.
3. **P13.3 Free Bubblewrap TWA Android APK (`android/`):** Configure Bubblewrap project, generate keystore outside repo, publish `/.well-known/assetlinks.json`, build signed release APK, verify fullscreen launch on Android 12 (`Tecno Spark Go` / 2 GB RAM class), write `docs/runbooks/apk-release.md`.

**Phase P13 Gate Check:**

- All 15 Offline/PWA/APK edge cases pass; Playwright 50-sale offline endurance + mid-sync chaos drop test passes with zero loss, zero duplicates, and 100% match against online control run.
- Signed APK installs cleanly on Android 12 with verified `assetlinks.json` (zero Chrome URL bar).
- `docs/reports/phase-13.md` written.

---

### PHASE P14 — Landing Site (`apps/landing`) & Launch Video (`apps/video`)

**Objective:** Ship high-converting, honest, zero-stock-photo landing page with direct APK download + SHA-256 verification and 45–60s dual-aspect launch video.

**Vertical Slices:**

1. **P14.1 Clean-Room Landing Site (`apps/landing`):** All 9 required sections (Hero in `Pixelify Sans`, 3 Ways of Selling with pixel art, Khata Story, Real Features, 4-Step Flow, Privacy Promise, Free-for-One-Shop statement, APK download with version/size/SHA-256 + EN/UR install guide, FAQ/WhatsApp/Legal footer), Magic UI polish, Paper-Pine background shader, SEO JSON-LD & OG images.
2. **P14.2 Launch Video (`apps/video`):** Verify Remotion license (or use Kdenlive/FFmpeg pipeline); capture real app flows (`isSample` labeled cleanly); render `1080x1920` (WhatsApp Status) + `1920x1080` (Web) + `10s` teaser + thumbnail with EN & UR captions and CC0/clean audio.

**Phase P14 Gate Check:**

- Landing achieves Mobile Lighthouse Performance `>= 90`, Accessibility `100`, SEO `>= 95`, zero overflow at `320–1536px` EN/UR; APK download SHA-256 matches file exactly.
- Both video aspect ratios play cleanly with verified captions.
- `docs/reports/phase-14.md` written.

---

### PHASE P15 — Security Hardening, Legal Review, Load Testing & 4-Week Pilot Launch

**Objective:** Prove production readiness across security, privacy, performance, load, accessibility, backups, native Urdu review, and a structured 4-week live shop pilot.

**Vertical Slices:**

1. **P15.1 Security & Privacy Audit:** Verify strict CSP/HSTS/Permissions headers, run full cross-shop/cross-customer tenancy suite, upload abuse tests (polyglot/oversized/EXIF verify), rate-limit 429 suite, retention purge cron verification, `gitleaks` & `pnpm audit`, write `docs/reports/security-review.md` & `docs/runbooks/incident.md`.
2. **P15.2 Backup & Restore Drill:** Run encrypted backup job -> restore into fresh Neon branch -> run Reconciliation Report (`I1–I7`) -> record exact RTO (`< 4h`) in `docs/reports/restore-drill.md`.
3. **P15.3 Load, A11y & Native Urdu Review:** Run free **k6** staging load test (`50` concurrent counters + `200` storefront visitors), complete `@axe-core/playwright` + `200%` zoom + `130%` font scale audit on every route, complete native Urdu speaker string review report (`docs/reports/urdu-review.md`), finalize `docs/legal/` drafts for lawyer/accountant review.
4. **P15.4 Four-Week Live Shop Pilot:** Execute Weeks 1–4 pilot plan (Parallel paper validation -> Counter live + 5 trusted delivery regulars -> Mohalla storefront + 3-day reminder dry run -> Metric audit & production go-live).

**Phase P15 Gate Check:**

- Every item in Production Launch Checklist (Part 4 Section 24.5) signed off with linked evidence.
- `docs/reports/phase-15.md` finalized.

---

## 5. MASTER `docs/spec/task.md` CHECKLIST

Copy to `docs/spec/task.md`. Tick `[x]` ONLY with linked test output and 1440px/390px EN+UR screenshot evidence.

```markdown
# KKGS DUKAAN — MASTER TASK CHECKLIST

## P0 Foundation

- [ ] Workspace (`pnpm` + Turborepo) initialized; `apps/web` & `apps/landing` stripped of template styling and build green
- [ ] `packages/tokens`: `theme.css`, self-hosted fonts, initial 12 sprites, 5 rectangular ASCII blocks, `en.json`/`ur.json`, contrast & i18n checks green
- [ ] `packages/contracts` & `packages/domain`: money/qty/rounding/phone/search-norm/hash-chain unit & property tests (`>= 95%`)
- [ ] `packages/db`: Group A & B Prisma schema, `pg_trgm`, migrations, `createScopedDb()` with cross-shop tenancy tests
- [ ] `apps/web/(auth)`: `AuthAdapter` (Clerk) + custom Sign-In, Sign-Up, OTP, PIN screens with `animations.md` motion
- [ ] `packages/ui` & `/admin/design-system`: core components, 5-state wrappers, Motion provider + `Ctrl+Shift+M` debug panel, full gallery
- [ ] `/api/health`, `StorageProvider` (Blob/Supabase/Local), `EmailProvider` (Resend/Fake), GitHub Actions CI + preview deploy green
- [ ] `docs/THIRD_PARTY_NOTICES.md` populated & `docs/reports/phase-0.md` complete with screenshots

## P1 Identity & Shop Setup

- [ ] Clerk webhook mirroring `User` idempotently + `ActorContext` session loader
- [ ] Full RBAC permission matrix & named policy limit evaluators tested (`packages/domain`)
- [ ] Post-sign-in role router, responsive sidebar/rail/bottom-tabs, Top Bar, Notification Center, Command Palette (`Ctrl+K`)
- [ ] Resumable Owner Onboarding Wizard + Sample Data (`isSample: true`) loader/purger with `SampleDataBanner`
- [ ] Staff invite flow, hashed PIN login (`/counter/lock` 5-attempt lockout), and Counter Kiosk Lock
- [ ] All `/app/settings/*` pages implemented & `docs/reports/phase-1.md` complete

## P2 Catalog & Inventory

- [ ] Group C & D schema + pure unit conversion, weighted avg/FIFO costing, FEFO, bundle, pricing precedence & reorder domain tests
- [ ] `/app/catalog` list, 6-tab Item Editor, Quick Add, Categories, Brands, Units & local conversion calculator
- [ ] Price Lists, Bulk Price Update wizard, Promotions (+ Price Simulator), Bundles
- [ ] `/app/inventory` overview, Movements (+ chain verifier), Batches/Expiry, Adjustments, Repacking, Locations/Transfers, Reservations job
- [ ] Live-sales-safe Stock Counts, CSV/Excel Import (+ 24h undo), Shelf Labels & QR (`S06`), Reorder, Dead-Stock Radar (`S32`), Catalog Delta API
- [ ] `I2` property tests green & `docs/reports/phase-2.md` complete

## P3 Counter POS & Receipts

- [ ] Order/Payment/Receipt/Drawer/Queue/`ReceiptSeries` schema + POS domain math (`amountToQty`, split pay, void, returns, drawer `I6`)
- [ ] `dukaan-offline-v1` IndexedDB counter store with write-failure guard & `< 50ms` add / `< 150ms` search over 20k items
- [ ] `/counter` full-bleed POS, barcode wedge+camera, loose weight & Rs-amount keypad, Customer Attach repricing, Hold/Resume, hotkeys, idle screen
- [ ] Payment flow (Cash notes, Khata + PIN override, Wallet verified default, Split + "Rest on Khata", Deliver-from-Counter, 5-min void)
- [ ] `/counter/returns` (exchanges), `/counter/queue` + wall display (`S07`), `/counter/drawer` (denominations, Z-summary, handover `S17`)
- [ ] `58mm`/`80mm`/`A5` (`S28`)/Digital (`/r/[token]`) receipts with Urdu rasterization, gapless device series, anti-fraud alerts
- [ ] All 30 Counter edge cases green & `docs/reports/phase-3.md` complete

## P4 Khata (Ledger, Credit & Recovery)

- [ ] Group F schema + domain math (balance `I1`, oldest-first/installment allocation, ageing, chase score, guardrails `S11`, hash chain)
- [ ] `/app/khata` split-pane list, Add/Edit Party (duplicate check, opening balance, `REFERENCE_ONLY` guarantor, consents), 8-tab Profile + `PAID` stamp
- [ ] Add Udhaar (`< 10s`, 2-min dup guard), Add Payment (overpayment advance), Reverse/Waiver/Write-Off, append-only Merge, Archive/Block
- [ ] Disputes (3-day SLA), Promises board (+ nightly missed job), Installment Plans, `KhataPause` (`S24`)
- [ ] Ageing Chase List, EN/UR PDF & PNG Statements, Time Machine (`S12`), 5-step Register Import (+ 24h undo)
- [ ] All 30 Khata edge cases + `I1` property tests green & `docs/reports/phase-4.md` complete

## P5 Storefront & Customer App

- [ ] `/s/[slug]` SEO storefront, categories, item page (`S06`), Quiet Shop (`S27`), Rates Board (`S05`), offline browse cache
- [ ] `/s/[slug]/cart` & one-page `/checkout` (guest COD, plain-text wallet proof, khata, price/stock diff gate, honeypot & rate limits)
- [ ] Staff-approved account linking, `/me` home, `/me/khata` Mirror (`S14`) with confirm/dispute/pay/promise/pause/quick-view
- [ ] Rashan Lists (`S01`), List From Photo (`S04`), Household (`S25`), `/me/notifications` (`S35`), `/me/privacy` (export/delete)
- [ ] All 25 Storefront edge cases + Lighthouse `>= 90`/`100` + `130%` font scale green & `docs/reports/phase-5.md` complete

## P6 Orders, Packing & Delivery

- [ ] Group E/G fulfillment schema + domain math (totals, tolerance, auto-accept, `whatsapp-parser` `S26`, substitution timeouts, ETA, batching, POD code `S16`, COD `I5`)
- [ ] `/app/orders` Kanban+Table board, 7-tab Order Detail, Staff Create, WhatsApp Inbox (`S26`), Quotes (`S22`), Group Orders (`S02`), Returns
- [ ] `/pack` stockroom surface (barcode scan, weights, Substitution Chat `S03`, bag labels, offline picking)
- [ ] `/app/delivery/*` (Zones, Ramadan-aware Slots, Live Board + Auto-Batch, Riders, A5 Route Sheets `S23` + bag gate, Dual-signed Handover `S15`)
- [ ] `/rider` one-handed PWA (`52px`, 4-digit code + photo fallback, COD, fail flow, Earnings Mirror `S34`) & `/s/[slug]/track/[code]`
- [ ] All 50 Orders+Delivery edge cases + Journey `J3` E2E green & `docs/reports/phase-6.md` complete

## P7 Staff, Attendance, Payroll & Tasks

- [ ] Group H schema + domain math (geofence, midnight shifts, leave balances, 5-type integer-halves payroll, proration, advance cap)
- [ ] `/me/work/*` (2-tap check-in/out + location consent, offline check-in, Checklists `S18`, Leave, Attendance, Payslips, Handover `S17`)
- [ ] `/app/people/*` (Staff + offboarding + Scorecard `S33`, Attendance + Corrections Inbox, Roster, Leave/Holidays, Tasks gallery)
- [ ] `/app/people/payroll` (draft preview, approve lock, mark paid -> `CashEntry`, EN/UR PDF payslips, nightly absence/auto-close cron)
- [ ] All 25 Staff edge cases + spreadsheet-verified 6-staff payroll test green & `docs/reports/phase-7.md` complete

## P8 Procurement, Finance & Committee

- [ ] Group I schema + domain math (PO totals, largest-remainder landed cost, price alert `S21`, cash accounts, safe expected cash, committee pot/draw)
- [ ] Suppliers + Price Memory (`S21`), POs (PDF/`wa.me`), atomic Goods Receipts (PO & Quick), Supplier Returns, Invoices (`S29`), Payments
- [ ] Hash-chained Cashbook, Accounts/Transfers/Reconciliation, Drawers, `< 15s` Expenses, Recurring Bills
- [ ] Day-End Closing (`/app/money/dayend`), Accountant RBAC Exports, isolated flagged Committee Manager (`S09`)
- [ ] All 25 Procurement/Finance edge cases + property tests green & `docs/reports/phase-8.md` complete

## P9 Communications & Reminders

- [ ] Group J schema + 13-step skip cascade, quiet/prayer/Jumma/Ramadan/customer rescheduler, variable validator, forbidden-phrase linter
- [ ] `/api/cron/reminders` (15m free cron), Resend + bounce webhook, VAPID Web Push, `wa.me` link builder, kill switches & 80% cap alerts
- [ ] `/app/comms/*` (6-tab Reminders Hub + one-handed `wa.me` stepper + Dry Run, Versioned Templates, Consented Campaigns)
- [ ] All 20 Comms edge cases + 7-day 40-customer simulation green & `docs/reports/phase-9.md` complete

## P10 Reports, Insights & Forecasting

- [ ] Group K schema + all 10 report aggregators, ABC analysis, Demand Sparks (`S20`), Invariant Reconciliation (`I1–I7`)
- [ ] `/app` Home Dashboard (4 KPI tiles + action cards) & privacy-safe Shop Pulse (`S31`)
- [ ] `/app/reports` (10 categories, `"View as table"`, drill-downs, RBAC-redacted async exports) & `/app/insights`
- [ ] Nightly `/api/cron/reconcile` tamper test + 90-day SQL reconciliation exact match & `docs/reports/phase-10.md` complete

## P11 Signature Features (S01–S35 Flagged Rollout)

- [ ] Tier 1 verified behind flags: `S16`, `S15`, `S08`, `S12`, `S14`
- [ ] Tier 2 verified behind flags: `S03`, `S07`, `S19`, `S31`, `S05`, `S06`
- [ ] Tier 3 verified behind flags: `S01`, `S24`, `S25`, `S35`, `S26`, `S28`
- [ ] Tier 4 verified behind flags: `S10` (snapshot/restore), `S20`, `S21`, `S23`, `S17`, `S18`, `S32`, `S34`
- [ ] Tier 5 verified behind flags: `S02`, `S04`, `S09`, `S11`, `S13` (20-command fixture + audio disclosure), `S22`, `S27`, `S29`, `S33`
- [ ] Tier 6 (`S30` Community Packs) explicitly deferred pending legal sign-off & `docs/reports/phase-11.md` complete

## P12 Super Admin & Platform

- [ ] 8h Admin auth + destructive re-auth + owner-approved expiring `SupportAccess` + `AdminAuditLog` hash chain
- [ ] All 13 `/admin/*` screens built (including free-tier Cost Monitor & finalized Design System Gallery)
- [ ] Zero-snooping tenancy tests green & `docs/reports/phase-12.md` complete

## P13 Offline, PWA & Free Android TWA APK

- [ ] Multi-tab Web Locks FIFO sync engine, poison-pill isolation, merge UI, sign-out guard, remote revoke wipe, quota guard
- [ ] Hand-written `sw.js`, 5 surface manifests, safe `UpdateBanner`, 2nd-visit `InstallPrompt` + iOS guide
- [ ] Bubblewrap TWA APK built, `assetlinks.json` verified on Android 12, `docs/runbooks/apk-release.md` written
- [ ] 50-sale offline endurance + chaos tests green & `docs/reports/phase-13.md` complete

## P14 Landing Site & Launch Video

- [ ] `apps/landing` clean-room build, EN/UR toggle, APK download + SHA-256, Lighthouse `>= 90`/`100`/`>= 95`
- [ ] `apps/video` 45–60s (`1080x1920` + `1920x1080`) + 10s teaser + thumbnail + EN/UR captions rendered
- [ ] `docs/reports/phase-14.md` complete

## P15 Security Hardening, Pilot & Launch

- [ ] Security headers, tenancy audit, upload abuse, rate-limit, retention purge, `gitleaks`, `pnpm audit` -> `docs/reports/security-review.md`
- [ ] Encrypted backup + live Neon branch restore drill (`< 4h RTO`) -> `docs/reports/restore-drill.md`
- [ ] k6 load test (`50` counters + `200` storefront), full `axe` + `200%` zoom, native Urdu review, legal drafts ready
- [ ] 4-week live shop pilot executed, paper register reconciled 1:1, launch checklist signed -> `docs/reports/phase-15.md`
```

---

## 6. RISK REGISTER & RELEASE CUT STRATEGY

### 6.1 Recommended V1 Commercial Launch Cut

Do not wait for all 35 signature flags before putting the system in Kamran Karyana General Store:

- **V1 Core Go-Live (P0–P10 + P13 + P15):** Identity, Catalog & Inventory, Offline Counter POS & Receipts, Khata Ledger & Recovery, Storefront & Customer Portal, Orders & Delivery/Rider PWA, Staff Attendance & Payroll, Procurement/Finance/Day-End, Polite `wa.me` Reminders, Reports & Reconciliation, Offline/PWA/APK.
- **Post-Launch Flagged Weekly Drops (P11):** Enable **one** signature feature flag per week starting with Tier 1 (`S16`, `S15`, `S08`, `S12`, `S14`), monitoring `/admin/health` and shop feedback for 7 days before flipping the next flag.

### 6.2 Key Technical & Operational Risks (Mitigations Built Into Plan)

1. **Free-Tier Quota Exhaustion (Neon storage / Resend emails / Blob bandwidth):** Mitigated by `/admin/costs` 80% warning gauges, WebP image re-encoding + 30-day photo retention purges, and provider abstraction interfaces allowing zero-code swaps.
2. **Vercel Hobby Commercial Terms:** Mitigated by keeping zero Vercel-only runtime lock-in so `apps/web` and `apps/landing` deploy cleanly to Netlify, Cloudflare Pages, or a low-cost VPS if needed at commercial scale.
3. **Offline Sync Clock Skew & Duplicate Writes:** Mitigated by mandatory client ULID `idempotencyKey`s, server-authoritative `businessDate` assignment, per-device `ReceiptSeries` block pre-allocation, and Web Locks multi-tab coordination.
4. **Urdu RTL Layout Breakage & Font Shaping on Thermal Printers:** Mitigated by CSS logical properties, `Noto Nastaliq Urdu` + `Noto Naskh Arabic` pairing, Chromium/Canvas rasterized Urdu thermal receipt path, and mandatory 8-viewport Playwright RTL overflow tests on every PR.
5. **Low-End 2 GB RAM Android Lag:** Mitigated by `<= 170 KB` route JS budget, virtualization over 100 rows, lazy-loaded charts/scanners/shaders, and automatic `Light Profile` downgrades with transparent user override.

## FREE-TIER ACCOUNTS ADDITION (Add to Section 1.2 Table)

| Capability                  | Primary Free Provider                      | Card Required? | Fallback / Notes                                                                                            |
| --------------------------- | ------------------------------------------ | -------------- | ----------------------------------------------------------------------------------------------------------- |
| Dev Ops Notifications & Bot | Discord Bot + Webhooks + HTTP Interactions | No             | 100% free serverless via `/api/webhooks/discord` (Ed25519 verified). Zero VPS needed.                       |
| AI Chatbot                  | Google Gemini API (AI Studio Free Tier)    | No             | Behind `AiProvider` (`gemini-2.5-flash`). Per-shop daily request & token caps + `FakeAiProvider` for tests. |

## PHASE PLACEMENT (Keep Existing Phase Order Clean)

- **In Phase P0 (Slice P0.7):** Add `DiscordDevProvider` interface + `FakeDiscordDevProvider` + `scrubDiscordPayload()` + GitHub Actions deploy ping to `#dukaan-health`.
- **In Phase P11 (Tier 3/4 — `S36` Gemini AI Chatbot):**
  - **P11.A — Schema, Providers & Safety Layer:** Add `AiConversation`, `AiMessage`, `AiUsageDaily` migrations; build `GeminiAiProvider` (SSE streaming, `@google/genai`, 20s timeout), `FakeAiProvider`, per-shop daily cap & sliding-window rate limiter, XML data-delimiter injection defense, and 30-day transcript purge cron.
  - **P11.B — Owner & Staff Copilot (`/app` Drawer):** Implement RBAC-filtered read tools + `propose_*` Confirm Card tools (`<AiConfirmCard />`), clickable source citation chips, EN/Roman Urdu/Urdu RTL streaming UI, and `Ctrl+Shift+A` shortcut.
  - **P11.C — Storefront & Customer Assistant (`/s/[slug]` & `/me`):** Implement public catalog/zone/hours tools with 1-tap `"Add to Cart"` product cards + strictly `partyId`-scoped authenticated order/khata/rashan tools behind `feature.s36_ai_storefront_chat`.
- **In Phase P12 (Slice P12.3 — Full Discord Dev Bot & Slash Commands):**
  - Wire live `DiscordDevProvider` into Outbox worker, Sentry/500 hooks, nightly Reconciliation (`I1–I7`), daily Backup jobs, PIN lockouts, `SupportAccess`, and `80%` free-tier quota monitors (including Gemini daily usage) with 5-minute anti-storm deduplication.
  - Build `POST /api/webhooks/discord` (Ed25519 signature verification, `DISCORD_DEV_GUILD_ID` + `DISCORD_DEV_USER_IDS` allowlist) supporting `/dukaan health`, `/dukaan quotas`, `/dukaan reconcile`, `/dukaan jobs`, and audited `/dukaan killswitch`.
  - Add Discord health & `"Send test dev alert"` panel in `/admin/health` and Gemini free-tier quota gauge in `/admin/costs`.

## ADDITIONS TO `docs/spec/task.md`

### Under `## P11 Signature Features`:

- [ ] `S36` Gemini AI Chatbot: `AiConversation`/`AiMessage`/`AiUsageDaily` migrations, `GeminiAiProvider` + `FakeAiProvider`, daily free-tier cap & 30-day purge cron
- [ ] `S36` Owner Copilot (`/app` drawer): RBAC-filtered read tools, `<AiConfirmCard />` write proposals (zero silent writes), source citations, EN/Roman UR/UR RTL streaming
- [ ] `S36` Storefront Assistant (`/s/[slug]`, `/me`): 1-tap Add-to-Cart cards, strict `partyId` isolation, all 15 AI edge-case & prompt-injection tests green

### Under `## P12 Super Admin & Platform`:

- [ ] `DiscordDevProvider` + `scrubDiscordPayload()` PII firewall (unit tested) + 5-min anti-storm deduplication wired to Errors/Health/Security/Quotas webhooks
- [ ] Serverless Discord Interactions (`POST /api/webhooks/discord`, Ed25519 verified, dev allowlist) with `/dukaan health|quotas|reconcile|jobs|killswitch` + Admin test-ping UI
