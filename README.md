<p align="center">
  <img src="./docs/assets/hero-banner.svg" alt="KKGS Dukaan Portal Animated Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15.5-2C423F?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-2F7A5C?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Turborepo-Monorepo-4C5B61?style=for-the-badge&logo=turborepo&logoColor=white" alt="Turborepo" />
  <img src="https://img.shields.io/badge/Android-Gradle%20%2F%20TWA-B8923A?style=for-the-badge&logo=android&logoColor=white" alt="Android" />
  <img src="https://img.shields.io/badge/Zero--Card-100%25%20Free%20Tier-2F7A5C?style=for-the-badge" alt="Free Tier" />
</p>

<p align="center">
  <img src="./docs/assets/tarazu-divider.svg" alt="Animated Divider" width="100%" />
</p>

## ✨ Overview

**KKGS Dukaan Portal** is a unified hybrid neighborhood commerce & operations platform built for Pakistani karyana/general stores—running **Counter POS**, **Append-Only Khata**, **WhatsApp Parchi Ordering**, **Mohalla Delivery**, **Staff Payroll**, and **Android Mobile** from **one integer-paisa domain engine**.

---

## 🏗️ Multi-Database Architecture

```mermaid
flowchart LR
  Web["apps/web (POS, Storefront, Backoffice)"] --> Primary["COMMERCE_PRIMARY\n(PostgreSQL / Neon)"]
  Web --> Analytics["ANALYTICS_WAREHOUSE\n(ANALYTICS_DATABASE_URL)"]
  Web --> Cache["CACHE_EPHEMERAL\n(Upstash Redis / RateLimitBucket)"]
  Web --> Offline["OFFLINE_DEVICE\n(IndexedDB dukaan-offline-v1)"]
```

| Database Role | Engine | Purpose |
| :--- | :--- | :--- |
| `COMMERCE_PRIMARY` | PostgreSQL (Neon + Prisma) | Orders, append-only Khata ledger, stock movements, staff payroll |
| `ANALYTICS_WAREHOUSE` | Separate Postgres Read-Replica (`ANALYTICS_DATABASE_URL`) | Heavy sales reports, FEFO dead-stock radar, audit queries |
| `CACHE_EPHEMERAL` | Upstash Redis (Postgres fallback) | Rate limiting, OTP throttling, session locks |
| `OFFLINE_DEVICE` | IndexedDB (`dukaan-offline-v1`) | Counter POS held carts, offline sales queue, Rider POD sync |

---

## 💳 Supported Payment Methods

All legacy/card/split options are removed. Only these **6 verified shop methods** are active:

1. **Easypaisa** *(Manual Verification via TID)*
2. **JazzCash** *(Manual Verification via TID)*
3. **Bank Transfer** *(Manual Verification via IBAN/Ref)*
4. **COD** *(Cash on Delivery to Mohalla Rider)*
5. **Pickup in Shop & Pay** *(Pay at Counter on Pickup)*
6. **Add in Khata** *(Confirmed manually after partial payment is added manually by Admin, Manager, or Owner)*

---

## 🎨 Motion, Preloaders & Role Identity

- **Preloaders (`≤ 1.1s`, interruptible):** `TarazuPreloader`, `ShutterRollupPreloader`, `ChaiRegisterPreloader`, `BarcodeLaserPreloader`, `PaperGrainSkeleton`
- **Micro-Interactions:** `RubberStampSlam` (`WASOOL` / `PAID`), `CashDrawerCoinCascade`, `LooseWeightSackFill`, `RiderRouteBreadcrumb`, `CounterBellRefresh`, `OrderPackingTruckSequence`, `PakistaniShopkeeperDoodle`
- **CNIC-Style Role Cards (`ShopCnicCard`):** Distinct designs for `OWNER`, `ADMIN`, `MANAGER`, `STAFF`, and `CUSTOMER`
- **Storefront Parchi & Rashan:**
  - Upload a photo or `.txt` of a handwritten *parchi*
  - **Matched Items** vs **Remaining Items** tabs with an **Alternatives** dropdown for out-of-stock items
  - Monthly **Rashan Bundle Builder** (`Rs 5,000` / `Rs 10,000` / `Rs 15,000`)

<p align="center">
  <img src="./docs/assets/tarazu-divider.svg" alt="Animated Divider" width="100%" />
</p>

## 🚀 Quick Start & Verification

```bash
cp .env.example .env.local
pnpm install
pnpm db:generate
pnpm dev
```

```bash
pnpm typecheck   # 6/6 packages
pnpm test        # @dukaan/domain + @dukaan/db
pnpm build       # @dukaan/landing + @dukaan/web
```

## 📱 Real Android App Setup (8 GB RAM Friendly)

See [ANDROID_WORKSPACE_SETUP.md](./docs/runbooks/ANDROID_WORKSPACE_SETUP.md) for the lightweight CLI + USB debugging + Expo EAS / Capacitor / Gradle setup tailored for **8 GB RAM, 1 GB VRAM, 4 CPU cores, 150 GB SSD**.
