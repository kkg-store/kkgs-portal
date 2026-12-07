# KKGS Portal — Simple Setup & Publishing Guide

Everything here is **100% free (no credit card needed)**.

---

## 1. Run Locally on Your PC

Open PowerShell in `D:\KKGS PORTAL`:

```powershell
pnpm install
```

Run the apps:
- **Main Shop (`http://localhost:3000`):** `pnpm --filter @dukaan/web dev`
- **Landing Page (`http://localhost:3001`):** `pnpm --filter @dukaan/landing dev`
- **Android App:** `pnpm --filter @dukaan/mobile start`

---

## 2. How to Get & Set API Keys

1. Copy `.env.example` to `apps\web\.env.local`:
   ```powershell
   Copy-Item .env.example apps\web\.env.local
   ```
2. Open `apps\web\.env.local` and paste your free keys:

### A. Database (PostgreSQL — Neon)
1. Go to **https://neon.tech** → Sign up free → Create a project.
2. Copy the connection string and paste it into **`DATABASE_URL`** and **`DIRECT_URL`**.

### B. Separate File Storage (For Payment Receipt Screenshots)
We use a **separate cloud storage** (not your PostgreSQL database) so Easypaisa, JazzCash, and Bank Transfer receipt uploads work fast and stay free on Vercel:
1. Go to **https://cloudinary.com** → Sign up free (25 GB free, no card).
2. Copy your **Cloud Name** → paste into **`CLOUDINARY_CLOUD_NAME`**.
3. Go to **Settings → Upload → Upload Presets → Add Upload Preset** → set **Signing Mode** to **Unsigned** → Save → paste its name into **`CLOUDINARY_UPLOAD_PRESET`**.
*(Alternatively, you can use **Supabase Storage** by setting `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`.)*

### C. Login / Auth (Clerk)
1. Go to **https://clerk.com** → Sign up free → Create Application.
2. Go to **API Keys** → copy both keys into **`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`** and **`CLERK_SECRET_KEY`**.

### D. Emails (Resend — Optional)
1. Go to **https://resend.com** → Sign up free → **API Keys → Create API Key**.
2. Paste into **`RESEND_API_KEY`**.

### E. Security Secrets (Run on Your PC)
Run this 3 times to generate 3 random keys for `ENCRYPTION_KEY`, `RECEIPT_TOKEN_SECRET`, and `CRON_SECRET`:
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 3. Make Website & Landing Page Live (Free, No Card)

1. Go to **https://vercel.com/new** and click **Continue with GitHub**.
2. **Main Shop (`apps/web`):**
   - Import **`kkg-store/kkgs-portal`**.
   - Set **Root Directory** to **`apps/web`**.
   - Paste your keys from `apps\web\.env.local` into **Environment Variables**.
   - Click **Deploy**.
3. **Landing Page (`apps/landing`):**
   - Click **Add New → Project** → import **`kkg-store/kkgs-portal`** again.
   - Set **Root Directory** to **`apps/landing`**.
   - Click **Deploy**.

---

## 4. Release Android `.apk` on GitHub

1. Build the signed APK:
   ```powershell
   cd "D:\KKGS PORTAL\apps\mobile"
   pnpm dlx eas-cli build -p android --profile preview
   ```
2. Download the `.apk` from the link EAS gives you.
3. Upload it to GitHub Releases:
   ```powershell
   gh release create v1.0.0 "C:\path\to\kkgs-portal.apk" --title "KKGS Portal v1.0.0"
   ```
4. Inside the Android app, go to **Backoffice → Settings** and set **Backend API URL** to your live Vercel URL.
