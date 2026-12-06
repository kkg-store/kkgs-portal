# Real Android App Workspace Setup (8 GB RAM / 1 GB VRAM / 4 Cores / 150 GB SSD)

## Is it possible on these specs?
**Yes.** Compiling Android apps (React Native / Expo, Capacitor, Flutter, or Native Kotlin) depends on **CPU + RAM**, not VRAM.
- **1 GB VRAM** is only a bottleneck if you run a GPU-accelerated Android Emulator.
- **Solution:** Skip the Android Emulator completely and test on a **real Android phone via USB (`adb`)**, or use **Expo EAS Cloud Build (Free Tier)** so Expo's servers compile the `.apk` / `.aab`.

---

## Step-by-Step Windows Setup (Lightweight, No Heavy Android Studio IDE)

### 1. Install Java 17 (Temurin JDK)
```powershell
winget install EclipseAdoptium.Temurin.17.JDK
```
Verify:
```powershell
java -version
```

### 2. Install Android Command-Line Tools Only (~2 GB instead of ~15 GB)
1. Download **Command line tools only** (`commandlinetools-win-*_latest.zip`) from `developer.android.com/studio#command-line-tools-only`.
2. Extract to `C:\Android\cmdline-tools\latest\`.
3. Set environment variables (User):
   - `ANDROID_HOME = C:\Android`
   - Add to `PATH`: `C:\Android\cmdline-tools\latest\bin` and `C:\Android\platform-tools`
4. Install only the required SDK packages:
```powershell
sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"
sdkmanager --licenses
```

### 3. Connect Your Physical Android Phone (Zero Emulator RAM)
1. On your Android phone: **Settings -> About Phone -> tap Build Number 7 times** -> **Developer Options -> Enable USB Debugging**.
2. Plug into PC via USB and verify:
```powershell
adb devices
```

### 4. Choose Your Framework & Build
- **Option A: React Native (Expo) + EAS Cloud Build (Best for 8 GB RAM)**
  ```powershell
  npx create-expo-app@latest kkgs-mobile
  cd kkgs-mobile
  npx expo start        # Scan QR with Expo Go on your phone
  npx eas build -p android --profile preview   # Builds APK in the cloud!
  ```
- **Option B: Capacitor (Wrap this Next.js / Web App into a Native Android APK)**
  ```powershell
  pnpm add @capacitor/core @capacitor/cli @capacitor/android
  npx cap init "KKGS Portal" "pk.kkgs.dukaan"
  npx cap add android
  npx cap open android  # Or build directly via ./gradlew assembleRelease
  ```
- **Option C: Existing TWA Gradle Build (`D:\KKGS PORTAL\android`)**
  `android/gradle.properties` is tuned for 8 GB RAM (`-Xmx2048m`, `workers.max=2`, `daemon=false`):
  ```powershell
  cd android
  .\gradlew.bat assembleRelease
  ```
