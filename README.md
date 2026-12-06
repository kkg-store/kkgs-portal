<p align="center">
  <img src="./docs/assets/hero-banner.svg" alt="KKGS Portal Animated Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/KKGS_Portal-Kamran_Karyana_General_Store-2C423F?style=for-the-badge" alt="KKGS Portal" />
  <img src="https://img.shields.io/badge/Next.js-15.5-2C423F?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/Expo_React_Native-Android_APK-2F7A5C?style=for-the-badge&logo=android&logoColor=white" alt="Android APK" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-4C5B61?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Zero--Card-100%25_Free_Tier-B8923A?style=for-the-badge" alt="Free Tier" />
</p>

<p align="center">
  <img src="./docs/assets/tarazu-divider.svg" alt="Animated Divider" width="100%" />
</p>

## ✨ Overview

**KKGS Portal** (**Kamran Karyana General Store**) is a unified hybrid neighborhood commerce, Khata, and operations system—running **Counter POS**, **Append-Only SHA-256 Khata**, **WhatsApp Parchi Ordering + Remaining Items Alternatives**, **Mohalla Delivery**, **Staff Payroll**, **5-Role CNIC Cards**, and a **Signed Android APK (`apps/mobile`)** from **one integer-paisa domain engine**.

<p align="center">
  <img src="./docs/assets/mobile-showcase.svg" alt="KKGS Portal CNIC Cards, Mobile APK & Parchi Alternatives" width="100%" />
</p>

---

## 💳 Manual-Verified Payment & Khata Pipeline

<p align="center">
  <img src="./docs/assets/payment-flow.svg" alt="KKGS Portal Manual Payment Verification Flow" width="100%" />
</p>

All legacy/card/split options are removed. Only these **6 verified shop methods** are active—with custom **`ManualPaymentVerifySequence`** animations on both Web and Android:

1. **Easypaisa** *(Manual TID Verification by Staff)*
2. **JazzCash** *(Manual TID Verification by Staff)*
3. **Bank Transfer** *(Manual IBAN/Ref Verification by Staff)*
4. **COD** *(Cash on Delivery to Mohalla Rider)*
5. **Pickup in Shop & Pay** *(Pay at Counter on Pickup)*
6. **Add in Khata** *(Confirmed manually after partial payment is added manually by Admin, Manager, or Owner)*

---

## 🏗️ Multi-Database Architecture

```mermaid
flowchart LR
  Web["apps/web + apps/mobile"] --> Primary["COMMERCE_PRIMARY\n(PostgreSQL / Neon)"]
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

## 🎨 Extensive Motion, Preloaders & Features

- **Preloaders (`≤ 1.1s`, interruptible):** `TarazuPreloader`, `ShutterRollupPreloader`, `ChaiRegisterPreloader`, `BarcodeLaserPreloader`, `PaperGrainSkeleton`
- **Micro-Interactions & Sequences:** `KkgsAnimatedLogo`, `LiveEventTopBanner`, `ManualPaymentVerifySequence`, `OrderPackingTruckSequence`, `PakistaniShopkeeperDoodle`, `RubberStampSlam`, `CashDrawerCoinCascade`, `LooseWeightSackFill`, `RiderRouteBreadcrumb`, `CounterBellRefresh`
- **CNIC-Style Role Cards (`ShopCnicCard`):** Distinct designs for `OWNER`, `ADMIN`, `MANAGER`, `STAFF`, and `CUSTOMER`
- **Storefront Parchi, Rashan & Coupons:**
  - Upload a photo or `.txt` of a handwritten *parchi*
  - **Matched Items** vs **Remaining Items** tabs with an **Alternatives** dropdown for out-of-stock items
  - Monthly **Rashan Bundle Builder** (`Rs 5,000` / `Rs 10,000` / `Rs 15,000`) & **Coupons** (`KKGS10`, `JUMMA50`, `RASHAN150`, `FIRST100`)
  - **Newsletter & Notification Bell** for abandoned cart, payment pending, order ready, and live sales

<p align="center">
  <img src="./docs/assets/tarazu-divider.svg" alt="Animated Divider" width="100%" />
</p>

## 🚀 Quick Start, Verification & Android APK

```bash
cp .env.example .env.local
pnpm install
pnpm db:generate
pnpm dev
```

```bash
pnpm typecheck   # 7/7 packages (including @dukaan/mobile)
pnpm test        # @dukaan/domain + @dukaan/db
pnpm build       # @dukaan/landing + @dukaan/web
```

```powershell
# Build Signed Android APK ("KKGS Portal") via EAS Cloud (0 local emulator RAM)
cd apps\mobile
pnpm dlx eas-cli login
pnpm build:apk
```

See [ANDROID_WORKSPACE_SETUP.md](./docs/runbooks/ANDROID_WORKSPACE_SETUP.md) for the lightweight 8 GB RAM Android setup guide.
