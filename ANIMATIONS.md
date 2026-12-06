<!-- ========================================================================= -->
<!-- KKGS DUKAAN :: MASTER MOTION, SHADER & ANIMATION SPECIFICATION            -->
<!-- File: animations.md                                                       -->
<!-- Aesthetic: "Paper, Pine & Pixels" (Strictly Light Mode — NO Dark Mode)    -->
<!-- Engine: motion/react (Motion) + Custom GLSL WebGL2/WebGL1 + Stepped SVG   -->
<!-- Constraints: GPU Transform/Opacity Only | LTR + Urdu RTL | 2GB RAM Safe   -->
<!-- ========================================================================= -->

# KKGS DUKAAN — EXHAUSTIVE MOTION & ANIMATION BLUEPRINT

---

## 1. MOTION PHILOSOPHY, PHYSICS TOKENS & GOVERNANCE

### 1.1 Core Motion Principles ("Paper, Pine & Pixels")

1. **Tactile Paper & Crisp Mechanics:** Animations feel like turning heavy cotton ledger paper, pressing a solid rubber `PAID` stamp, flipping a mechanical counter wheel, and watching crisp 8-bit pixel sprites step at `8–12 fps`. Never floaty, never neon, never bouncy cartoon physics.
2. **Strictly Light-Surface Harmony:** Every shader, glow, shimmer, and highlight operates strictly on the light Paper-Pine palette (`#F6F7F6`, `#FFFFFF`, `#E3E9E7`, `#2C423F`, `#4C5B61`, `#829191`, `#2F7A5C`, `#A4473A`, `#B8923A`). **NO dark-mode neon blooms or black backdrops.**
3. **GPU-Composited Discipline:** Animate **ONLY** `transform`, `opacity`, `clip-path`, and SVG `pathLength` / `stroke-dashoffset`. Never animate `width`, `height`, `top`, `left`, `margin`, or `padding` on hot paths (use Motion `layout` / `layoutId` FLIP transforms instead).
4. **Zero Input Blocking:** No animation may ever block taps, clicks, barcode scans, or keyboard shortcuts. Pressing a key or scanning a barcode during an idle screen, preloader, or transition immediately interrupts or completes the animation.
5. **Photosensitivity & Comfort:** Zero flashing exceeding `3 Hz`. Zero disorienting scroll-jacking or heavy parallax.
6. **Bidi / Urdu RTL Directionality:** Every directional slide (`x` offset, arrow nudge, sheet edge, underline sweep, stepper progression) reads `dir = document.documentElement.dir` and automatically negates `x` in `rtl` mode (`const dirSign = isRtl ? -1 : 1`). Time-axis charts stay Left-to-Right.
7. **Visible by Default, Transparently Controllable:**
   - User setting: `FULL` (default) | `REDUCED` | `OFF`.
   - OS `prefers-reduced-motion: reduce` defaults effective mode to `REDUCED` (gentle `150ms` opacity fades only, zero travel/shake/shaders) AND displays a dismissible notice with a **`"Use full animations"`** override button.
   - Low-end device detection (`navigator.connection.saveData`, `navigator.deviceMemory <= 2`, `battery.level < 0.15`, `hardwareConcurrency <= 2`) downgrades shaders & springs to `LIGHT_PROFILE` transparently with a visible notice and **`"Use full effects"`** override button. Never degrade silently.
   - `Ctrl+Shift+M` opens the floating **`<MotionDebugPanel />`** showing OS reduced-motion state, saved user preference, detected device profile, live FPS, active WebGL shader state, and instant live mode switcher.

### 1.2 Authoritative Physics & Timing Tokens (`packages/ui/src/motion/tokens.ts`)

NEVER hard-code magic durations or bezier strings inside components. Import exclusively from `MOTION_TOKENS`:

```ts
// packages/ui/src/motion/tokens.ts
export const MOTION_DURATION = {
  instant: 0.08, // 80ms  — micro press feedback, pixel step snap
  fast: 0.15, // 150ms — hover lifts, tooltips, focus rings, reduced fades
  base: 0.25, // 250ms — dialogs, dropdowns, tabs, OTP digit pop
  slow: 0.4, // 400ms — drawers, sheets, stamp press, chart draw-in
  page: 0.5, // 500ms — page enter, auth card choreography
  preloader: 1.1, // 1100ms max — initial cold boot preloader (never exceeds 1.2s)
} as const;

export const MOTION_EASE = {
  out: [0.22, 1, 0.36, 1] as const, // Primary crisp deceleration (paper settle)
  inOut: [0.65, 0, 0.35, 1] as const, // Symmetric state morphs
  stamp: [0.34, 1.45, 0.64, 1] as const, // Controlled overshoot for PAID stamp & check pop
  linear: [0, 0, 1, 1] as const, // Continuous progress / shader time
} as const;

export const MOTION_SPRING = {
  snappy: { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.8 },
  gentle: { type: "spring" as const, stiffness: 180, damping: 24, mass: 1.0 },
  drawer: { type: "spring" as const, stiffness: 320, damping: 34, mass: 0.9 },
  tactile: { type: "spring" as const, stiffness: 520, damping: 30, mass: 0.6 },
  shake: { type: "spring" as const, stiffness: 700, damping: 18, mass: 0.5 },
} as const;

export const MOTION_STAGGER = {
  tight: 0.03, // 30ms — OTP boxes, dropdown items, PIN dots
  base: 0.04, // 40ms — list rows, cards (STRICT CAP: max 8 staggered items)
  section: 0.07, // 70ms — auth form blocks, footer columns
  maxItems: 8, // Items at index >= 8 appear immediately with item 7 (zero endless waiting)
} as const;

export const PIXEL_FPS = {
  idle: 6, // 6 fps (166ms step) — ambient sprites, hourglass, shop awning
  active: 8, // 8 fps (125ms step) — loading dots, bell ring, motorcycle wheels
  crisp: 12, // 12 fps (83ms step) — coin spin, page flip, envelope launch, stamp
} as const;
```

### 1.3 Global Motion Context Provider (`packages/ui/src/motion/MotionProvider.tsx`)

Wrap the entire application root inside `<MotionProvider>` (which configures `<MotionConfig reducedMotion={effectiveReduced}>`):

```ts
export type MotionMode = "FULL" | "REDUCED" | "OFF";

export interface MotionRuntimeState {
  osPrefersReduced: boolean;
  userPreference: MotionMode | "SYSTEM";
  isLowEndDevice: boolean; // Save-Data | RAM <= 2GB | Battery < 15% | Offline Load-Shedding
  userOverrideFullEffects: boolean;
  showDecorativeArt: boolean;
  effectiveMode: MotionMode; // Computed truth
  shadersEnabled: boolean; // True ONLY when effectiveMode === 'FULL' && !isLowEndDevice && webglAvailable
  isRtl: boolean;
  dirSign: 1 | -1; // 1 for LTR, -1 for RTL
}
```

- **Resolution Logic:**
  - If `userPreference === 'OFF'` -> `effectiveMode = 'OFF'`, `shadersEnabled = false`.
  - If `userPreference === 'FULL'` -> `effectiveMode = 'FULL'`, `shadersEnabled = (!isLowEndDevice || userOverrideFullEffects) && webglAvailable`.
  - If `userPreference === 'REDUCED'` -> `effectiveMode = 'REDUCED'`, `shadersEnabled = false`.
  - If `userPreference === 'SYSTEM'` -> if `osPrefersReduced` then `'REDUCED'` (show notice banner with `"Use full animations"`), else if `isLowEndDevice && !userOverrideFullEffects` then `'REDUCED'` (show notice banner with `"Use full effects"`), else `'FULL'`.
- **Utility Helper `resolveTransition(mode, fullTransition)`:**
  - `FULL` -> returns `fullTransition`.
  - `REDUCED` -> returns `{ duration: 0.15, ease: MOTION_EASE.out }` (and strips `x`/`y`/`scale`/`rotate` deltas to `0`/`1`, preserving `opacity`).
  - `OFF` -> returns `{ duration: 0 }`.

---

## 2. BACKGROUND SHADER SYSTEM ("PAPER, PINE & INK DRIFT")

### 2.1 Where Background Shaders Appear (and Where They Never Appear)

- **Allowed Routes (Lazy-loaded via `next/dynamic({ ssr: false })`):**
  1. `apps/landing` Hero & CTA sections (`variant="landing"` — rich linen grain + gentle organic pine/sage/brass currents + subtle pixel ledger grid).
  2. `apps/web/(auth)` Sign-In, Sign-Up, Verify OTP, and PIN Lock backdrops (`variant="auth"` — calm, slow-drifting warm ledger paper with whisper-soft pine & sage ink washes around the 440px centered card).
  3. `/counter` Idle Screen (after 60s empty cart, desktop/non-low-end only, `variant="idle"` — ultra-slow ambient paper texture behind Today's Rates Board).
- **Strictly Forbidden:** Dense operational tables (`/app/khata`, `/app/inventory`, `/app/reports`), active checkout forms, Counter POS active sale screen, Rider PWA (battery preservation), and legal/print pages.

### 2.2 Complete GLSL Vertex & Fragment Shader (`packages/ui/src/motion/shaders/paperPineShader.ts`)

- **Performance Guardrails:**
  - Cap `devicePixelRatio` at `Math.min(window.devicePixelRatio, 1.5)` (cuts GPU fragment work by 44–75% on high-DPI phones).
  - Throttle to `30 fps` max for calm ambient motion (zero wasted 120Hz GPU drain).
  - Immediately pause `requestAnimationFrame` when `document.hidden === true` OR when canvas leaves viewport (`IntersectionObserver`).
  - Listen for `webglcontextlost` -> immediately fall back to the CSS Paper-Pine radial gradient without crashing.
  - Zero external Three.js dependency needed on auth/landing routes — runs on a **< 2.5 KB raw WebGL1/WebGL2 fullscreen triangle** (`3` vertices, zero vertex buffer bloat).

```glsl
// VERTEX SHADER (Fullscreen single triangle — zero quad seam)
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
```

```glsl
// FRAGMENT SHADER — "Paper, Pine & Pixels" Light Ledger Atmosphere
precision mediump float;

varying vec2 v_uv;

uniform float u_time;        // Smooth seconds (paused on tab hide)
uniform vec2  u_resolution;  // Canvas pixel dimensions
uniform vec2  u_pointer;     // Smoothed normalized pointer [0..1], damped lerp 0.05
uniform float u_intensity;   // 0.0 -> 1.0 fade-in on mount (never pops abruptly)
uniform float u_variant;     // 0.0 = auth (calm), 1.0 = landing (expressive), 2.0 = idle

// Fast deterministic 2D hash for archival cotton paper grain
float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Smooth value noise
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// 3-octave FBM (kept to 3 octaves for 2GB RAM / integrated GPU efficiency)
float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    value += amp * noise(p);
    p = rot * p * 2.02;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  // Strict "Paper, Pine & Pixels" palette (Light Mode ONLY)
  vec3 colPaper      = vec3(0.965, 0.969, 0.965); // #F6F7F6
  vec3 colAccentSoft = vec3(0.890, 0.914, 0.906); // #E3E9E7
  vec3 colSageTint   = vec3(0.808, 0.855, 0.843); // Softened sage wash
  vec3 colPineWash   = vec3(0.173, 0.259, 0.247); // #2C423F (used at very low alpha)
  vec3 colBrassGlow  = vec3(0.910, 0.816, 0.541); // #E8D08A (whisper warmth)

  float speed = u_variant > 0.5 ? 0.075 : 0.045;
  float t = u_time * speed;

  // Domain-warped gentle watercolor ink wash on cotton paper
  vec2 q = vec2(
    fbm(p * 1.45 + vec2(0.0, t)),
    fbm(p * 1.45 + vec2(4.2, -t * 0.8))
  );
  float wash = fbm(p * 1.8 + q * 1.15 + vec2(t * 0.4, 0.0));

  // Subtle pointer warmth aura (only noticeable on desktop pointer movement)
  vec2 ptr = vec2((u_pointer.x - 0.5) * aspect, (1.0 - u_pointer.y) - 0.5);
  float ptrDist = length(p - ptr);
  float ptrGlow = exp(-ptrDist * ptrDist * 5.5) * 0.14 * u_intensity;

  // Blend soft sage & accent paper washes
  vec3 color = mix(colPaper, colAccentSoft, smoothstep(0.28, 0.78, wash));
  color = mix(color, colSageTint, smoothstep(0.55, 0.92, wash) * (u_variant > 0.5 ? 0.55 : 0.35));

  // Corner pine vignette (ultra-subtle framing so foreground card pops cleanly)
  float edge = smoothstep(0.35, 1.15, length(p));
  color = mix(color, colPineWash, edge * 0.055);

  // Subtle brass sunlight warmth near pointer & top-start corner
  color = mix(color, colBrassGlow, ptrGlow * 0.45);

  // Crisp subtle pixel-ledger micro-grid (32px grid lines at 3.5% pine opacity)
  vec2 pixelCoord = gl_FragCoord.xy;
  vec2 gridCell = mod(pixelCoord, 32.0);
  float gridLine = step(gridCell.x, 1.0) + step(gridCell.y, 1.0);
  float gridMask = clamp(gridLine, 0.0, 1.0) * (1.0 - smoothstep(0.15, 0.85, length(p)));
  color = mix(color, colPineWash, gridMask * (u_variant > 0.5 ? 0.045 : 0.030));

  // Fine archival paper grain (static per pixel so it never shimmers noisily)
  float grain = (hash21(floor(pixelCoord * 0.5)) - 0.5) * 0.018;
  color += grain;

  // Smooth entrance from pure --paper
  color = mix(colPaper, color, u_intensity);

  gl_FragColor = vec4(color, 1.0);
}
```

### 2.3 Zero-WebGL / Reduced-Motion / Low-End CSS Fallback

Whenever `shadersEnabled === false` (`REDUCED`, `OFF`, low-end Android, battery `< 15%`, or `webglcontextlost`), `<PaperPineShaderBackground />` renders a static zero-JS CSS layer matching the exact aesthetic:

```css
.paper-pine-fallback {
  background-color: var(--paper);
  background-image:
    radial-gradient(
      60% 50% at 15% 15%,
      rgba(227, 233, 231, 0.9) 0%,
      transparent 70%
    ),
    radial-gradient(
      50% 45% at 85% 85%,
      rgba(232, 208, 138, 0.16) 0%,
      transparent 65%
    ),
    linear-gradient(to right, rgba(44, 66, 63, 0.03) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(44, 66, 63, 0.03) 1px, transparent 1px);
  background-size:
    100% 100%,
    100% 100%,
    32px 32px,
    32px 32px;
}
```

---

## 3. PRELOADER & APP BOOT ANIMATIONS

### 3.1 Cold-Boot Surface Preloader (`<AppPreloader />`)

- **Rule:** Appears ONLY on initial cold app hydration or Counter POS IndexedDB catalog warm-up (`<= 1100ms` total; if hydration completes in `< 180ms`, skip preloader entirely to avoid flash!).
- **Anatomy:** Full-viewport `--paper` surface (`z-index: 70`, `100dvh`) with centered lockup:
  1. **Frame `0ms–200ms`:** Crisp `<AsciiArt name="ledger-mark" />` (pine `#2C423F`) fades in (`opacity: 0 -> 1`) paired with the animated **Open Ledger Page-Flip `<PixelSprite>`** stepping at `12 fps`.
  2. **Frame `180ms–650ms`:** Dynamic `Shop.name` (from cached settings / public config, never hard-coded) rises `10px -> 0` in `Bricolage Grotesque` (or `Noto Nastaliq Urdu` in `ur`) with a thin `2px` `--kkgs-pine` ledger rule drawing cleanly from `scaleX(0)` -> `scaleX(1)` (`transform-origin: start`, automatically RTL-aware).
  3. **Frame `300ms–900ms`:** Crisp pixel progress track (`height: 6px`, `border-radius: 0`, `1px solid var(--kkgs-pine)`, stepped fill segments in `--kkgs-pine` with brass highlight tip) tracks real boot milestones (`Loading fonts` -> `Checking session` -> `Syncing catalog`). Never a fake linear timer!
  4. **Exit Curtain (`duration: 380ms`, `ease: MOTION_EASE.out`):** Content card scales gently `0.985 -> 1` underneath while the preloader overlay dissolves smoothly (`opacity: 1 -> 0`, `y: 0 -> -12px`, `pointer-events: none` immediately on exit start so user can click right away).
- **Reduced / Off Mode:** Instant `150ms` opacity dissolve (or `0ms` in `OFF`) with static pixel sprite.

### 3.2 Route-Change Top Progress Bar (`<TopProgressBar />`)

- Anchored at `top: 0`, `height: 3px`, `z-index: var(--z-toast)`.
- Triggers on Next.js App Router navigation if transition takes `> 120ms`.
- Uses `--kkgs-pine` bar with a subtle `24px` `--brass-light` leading pulse, easing asynchronously (`0% -> 35% -> 72% -> 90%`) and snapping cleanly to `100%` + `opacity: 0` (`180ms`) on route commit.

### 3.3 Page Enter Template (`apps/web/src/components/PageTransition.tsx`)

- Every route group uses a lightweight client wrapper (`template.tsx` or layout leaf):
  - `initial={{ opacity: 0, y: 12 }}`
  - `animate={{ opacity: 1, y: 0 }}`
  - `transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE.out }}`
  - Zero blocking exit animation on App Router navigations (instant swap -> crisp enter feels 2x faster on Android).

---

## 4. LOADER & SKELETON ANIMATION SUITE

Every async boundary MUST use one of these 5 semantic loaders — NEVER a generic centered circular spinner on a blank page, and NEVER `"Loading..."` text without context:

1. **Layout-Matched Paper Shimmer Skeleton (`<Skeleton />`):**
   - Base fill: `--muted-bg` (`#EEF1F0`), border `1px solid var(--line)`.
   - Shimmer sweep: diagonal `110deg` linear-gradient (`transparent 0%`, `rgba(255,255,255,0.65) 50%`, `transparent 100%`) translating via GPU `transform: translateX(-100%) -> translateX(100%)` over `1.4s ease-in-out infinite` (automatically flips direction in RTL).
   - In `REDUCED` mode: gentle opacity pulse (`0.55 -> 0.90 -> 0.55` over `1.8s`). In `OFF` mode: static `--muted-bg`.
   - Exact variants: `SkeletonStatRow` (4 equal-height tiles), `SkeletonTable` (sticky header + 8 rows matching exact column widths), `SkeletonCardGrid`, `SkeletonProfileHeader`, `SkeletonPosGrid`.

2. **Stepped Pixel Loading Dots (`<PixelLoader />`):**
   - 3 crisp `6px x 6px` square pine/sage/brass pixel blocks stepping vertically (`0px -> -4px -> 0px`) using `steps(1, end)` at `8 fps` (`125ms` phase offset per dot).
   - Used inside inline buttons, search input trailing slot, and async calculation badges.

3. **Ledger Sync Orbital Ring (`<SyncSpinner />`):**
   - `16px` `lucide-react` `RefreshCw` icon rotating `360deg` smoothly (`1.0s linear infinite`) inside `<SyncPill status="SYNCING" />`, transitioning via `AnimatePresence` with `scale: 0.7 -> 1` into a `Check` icon (`--success`) when sync completes.

4. **Odometer / Number Count-Up (`<AnimatedMoney />`):**
   - On first mount of Hero KPI cards (`/app`, `/app/khata`, `/me`): counts smoothly from `0` to target integer paisa over `450ms` (`MOTION_EASE.out`) **once only**.
   - On live value updates (e.g., Counter POS Grand Total changing as items scan, or Cash Drawer denomination total updating): individual changed digits perform a vertical mechanical odometer roll (`y: +100% -> 0` for increases, `y: -100% -> 0` for decreases, `180ms`, `MOTION_SPRING.snappy`, strictly `tabular-nums` so layout width NEVER jitters).

5. **Chart Draw-In Loader (`<AnimatedChart />`):**
   - Recharts lines/bars animate left-to-right on mount (`animationDuration={400}`, `animationEasing="ease-out"`, disabled when `effectiveMode !== 'FULL'`).
   - Empty data renders `<EmptyState sprite="chart-bars" />` with zero fake curve animation.

---

## 5. BUTTON & INTERACTIVE CONTROL ANIMATIONS

Every button in `packages/ui/src/components/Button.tsx` obeys verb-first, zero-clipping, zero-wrap rules and implements these exact micro-interactions:

### 5.1 Core Button Variants (`primary`, `secondary`, `ghost`, `destructive`, `link`)

- **Hover (pointer devices `@media (hover: hover)`):**
  - `primary`: background transitions `--primary` (`#2C423F`) -> `--primary-hover` (`#243835`) (`150ms`), subtle elevation `translateY(-1px)` + `--shadow-sm`.
  - `secondary` / `ghost`: surface shifts to `--accent-soft` (`#E3E9E7`), icon nudges `2px * dirSign` on directional CTAs (`ArrowRight`, `ChevronRight`).
- **Press (`whileTap`):**
  - Crisp tactile compression: `scale: 0.98`, `y: 0`, `transition: { duration: 0.08, ease: MOTION_EASE.out }`.
- **Focus Visible:**
  - `2px solid var(--ring)` with `2px` offset ring expanding smoothly (`outline-offset: 0 -> 2px`, `120ms`).
- **Loading State Morph (Zero Layout Shift):**
  - Button locks its rendered `min-width` to prevent jitter.
  - Label stays visible (shifted smoothly or dimmed to `opacity: 0.85`) while `<PixelLoader />` enters from `scale: 0.6, opacity: 0` on the leading side (`150ms`). Never replaces a descriptive verb button with an unlabeled spinner!
- **Success State Morph (`state === 'success'`):**
  - Background smoothly crossfades to `--success` (`#2F7A5C`), leading loader morphs into an animated SVG check path (`pathLength: 0 -> 1`, `240ms`, `MOTION_EASE.stamp`), holds `900ms`, then resets cleanly.

### 5.2 Signature Pixel Button (`variant="pixel"`)

- Used on Landing CTAs, Onboarding milestones, and high-craft callouts.
- `border-radius: 0`, `2px solid var(--kkgs-pine)`, resting `box-shadow: 3px 3px 0 0 var(--kkgs-pine)`.
- **Hover:** lifts diagonally `translate(-1px, -1px)` with `box-shadow: 4px 4px 0 0 var(--kkgs-pine)` (`80ms` crisp step).
- **Press (`whileTap`):** mechanically depresses `translate(3px, 3px)` with `box-shadow: 0px 0px 0 0 var(--kkgs-pine)` (`60ms`) — feels like pressing a real hardware key.

### 5.3 Press-and-Hold Safety Button (`<ConfirmHold />`)

- Required for destructive / high-value actions (Write-off, Merge parties, Bulk price update > N items, Cancel paid order, High-value reversal).
- Hold duration: `1200ms` (supports both pointer-hold AND keyboard `Space`/`Enter` hold for WCAG 2.2 AA).
- **Choreography:**
  - Inside the button, a clip-path fill bar (`--danger` or `--kkgs-pine`) sweeps smoothly from logical `start -> end` (`scaleX: 0 -> 1`, `linear 1.2s`).
  - Subtle micro-tension scale `1 -> 0.985` while holding.
  - Releasing early snaps the fill bar back to `0` (`MOTION_SPRING.snappy`) with aria-live message `"Keep holding to confirm"`.
  - Reaching `100%` triggers haptic pulse (`navigator.vibrate?.(25)`), brief `scale: 1.02 -> 1` pop, and executes action.

### 5.4 Toggle, Switch, SegmentedControl & FAB Cluster

- **Switch:** Thumb glides across track via `layout` + `MOTION_SPRING.snappy`, subtly stretching horizontally (`scaleX: 1.12 -> 1`) mid-travel.
- **SegmentedControl & Tabs:** Active pill / underline indicator slides seamlessly between options using Motion `layoutId="segment-active-[id]"` (`MOTION_SPRING.snappy`).
- **FAB Cluster (Mobile Quick Actions):** Primary `+` button rotates `0deg -> 45deg` (`MOTION_SPRING.snappy`) while up to 3 labeled speed-dial actions fan upward with `30ms` stagger (`y: 16 -> 0, scale: 0.85 -> 1, opacity: 0 -> 1`).

---

## 6. HEADER, NAVBAR, SIDEBAR & FOOTER ANIMATIONS

### 6.1 Top Application Header (`<AppHeader />`)

- **Scroll-Aware Elevation (`useScroll` + `useTransform`):**
  - At `scrollY === 0`: flush with `--paper`, `border-bottom: 1px solid var(--line)`, `box-shadow: none`.
  - Past `scrollY > 12px`: transitions smoothly (`180ms`) to `rgba(255, 255, 255, 0.92)` with `backdrop-filter: blur(8px)` (disabled in `LIGHT_PROFILE` -> solid `#FFFFFF`) and `--shadow-sm`.
- **Shop Status Chip (`Open` / `Closed` / `Back at HH:MM`):**
  - When `Open`: a `6px` `--success` dot emits a slow calm beacon ring (`scale: 1 -> 2.1, opacity: 0.45 -> 0` every `2.8s` — strictly `< 0.4 Hz`).
- **SyncPill (`Saved on this device` | `Syncing` | `Synced` | `Needs attention`):**
  - Uses `layout` smooth pill width resizing (`MOTION_SPRING.snappy`) as text & icon swap via `AnimatePresence mode="popLayout"`.
  - `Needs attention`: subtle single amber border highlight pulse on arrival (never continuous flashing).
- **Notification Bell:**
  - When unread count increments: bell icon performs a 3-swing damped pendulum ring (`rotate: [0, -14, 12, -8, 4, 0]`, `420ms`) and red/pine count badge pops (`scale: 0.4 -> 1.15 -> 1`, `MOTION_SPRING.stamp`).
- **EN / اردو Language Toggle:**
  - Smooth horizontal crossfade (`opacity: 0 -> 1, y: -4 -> 0`, `150ms`) as layout switches `dir="ltr"` <-> `dir="rtl"`.

### 6.2 Desktop Sidebar (`248px` <-> `72px` Rail) & Mobile Navigation

- **Sidebar Collapse/Expand:**
  - Smooth spring width transition (`248px <-> 72px`, `MOTION_SPRING.gentle`) using CSS grid/transform-friendly container while text labels fade out cleanly (`opacity: 1 -> 0`, `100ms`) BEFORE width finishes shrinking so zero text wraps mid-collapse!
- **Active Navigation Indicator:**
  - Shared `layoutId="sidebar-active-pill"` glides vertically from previous nav item to newly active nav item (`MOTION_SPRING.snappy`) with a crisp `3px` `--kkgs-pine` leading accent bar (`inset-inline-start: 0`).
- **Collapsible Nav Groups:**
  - Chevron rotates `0deg -> 90deg` (or `-90deg` in RTL) (`180ms`), group items expand via `AnimatePresence` (`opacity: 0 -> 1, y: -6 -> 0`, `200ms`).
- **Mobile Bottom Tab Bar (`< 768px`):**
  - Active tab icon springs gently upward (`y: 0 -> -2px`, `scale: 1 -> 1.08`, `MOTION_SPRING.snappy`) with active dot pill sliding horizontally via `layoutId="mobile-tab-dot"`.
  - Center Raised `+ Add` Button: subtle shadow lift + `scale: 0.94` tactile press opening the Quick-Add Bottom Drawer.
- **Mobile `"More"` Full-Height Drawer & Side Sheets:**
  - Enters from bottom (mobile) or logical `end` edge (desktop) with `MOTION_SPRING.drawer`, backdrop fades `opacity: 0 -> 1` (`rgba(44, 66, 63, 0.28)`), supports vertical drag-to-dismiss with velocity threshold (`> 400px/s` or `> 35%` height).
- **Command Palette (`Ctrl+K`):**
  - Backdrop fades in `150ms`; palette card scales `0.96 -> 1` + `y: -8 -> 0` + `opacity: 0 -> 1` (`200ms`, `MOTION_EASE.out`).
  - Highlighted result row slides smoothly via `layoutId="cmd-active-row"` as user presses `ArrowUp` / `ArrowDown`.

### 6.3 Footer Animations (`apps/landing` & Storefront `/s/[slug]`)

- **Viewport Reveal (`whileInView`, `viewport={{ once: true, amount: 0.2 }}`):**
  - Top archival `1px` divider line draws from logical `start` -> `end` (`scaleX: 0 -> 1`, `450ms`, `MOTION_EASE.out`).
  - Footer link columns stagger in (`y: 16 -> 0, opacity: 0 -> 1`, `70ms` stagger, max 4 columns).
- **Link Hover Micro-Interaction:**
  - Pine underline grows cleanly from logical `start` (`transform-origin: start`, `scaleX: 0 -> 1`, `180ms`, `MOTION_EASE.out`).
- **APK Download Card & SHA-256 Copy Button:**
  - Subtle pixel-arrow download nudge (`y: [0, 3, 0]` on hover, `280ms`).
  - Clicking `"Copy SHA-256"` morphs `Copy` icon -> animated `Check` icon + `"Copied"` toast badge (`200ms`).
- **Back-to-Top Button:**
  - Appears past `600px` scroll (`opacity: 0 -> 1, scale: 0.85 -> 1, y: 10 -> 0`, `200ms`); hover nudges arrow `-2px`.

---

## 7. AUTHENTICATION CHOREOGRAPHY: SIGN-IN, SIGN-UP, SENDING OTP, VERIFY OTP & PIN LOCK

All auth screens live in `apps/web/src/app/(auth)/` using 100% custom Paper-Pine UI over `AuthAdapter` (Clerk). Every form sits inside a `440px` crisp white card (`border: 1px solid var(--line)`, `border-radius: 20px`, `--shadow-md`) floating over `<PaperPineShaderBackground variant="auth" />`.

### 7.1 Auth Shell & Page Entry Choreography (Sign-In & Sign-Up)

1. **T = `0ms`:** `<PaperPineShaderBackground variant="auth" />` fades `u_intensity: 0 -> 1` over `600ms`.
2. **T = `60ms`:** Top compact auth bar (Shop/Brand emblem + `EN / اردو` toggle + Help link) enters (`opacity: 0 -> 1, y: -8 -> 0`, `250ms`).
3. **T = `100ms`:** Auth Card enters (`opacity: 0 -> 1, y: 18 -> 0, scale: 0.98 -> 1`, `380ms`, `MOTION_EASE.out`).
4. **T = `180ms`:** Header pixel badge (`<PixelSprite name="key" />` for Sign-In, `<PixelSprite name="shop-front" />` for Sign-Up) pops in (`scale: 0.8 -> 1`, `220ms`), followed by Title (`Bricolage Grotesque` / `Noto Nastaliq Urdu`) and subtitle (`40ms` stagger).
5. **T = `240ms–420ms`:** Form groups stagger cleanly (`45ms` apart, max 6 blocks):
   - Auth Method Segmented Tabs (`Email Code (OTP)` | `Password` | `Google`) with sliding `layoutId="auth-method-pill"`.
   - Switching between `Email Code` and `Password` OR transitioning between `/sign-in` and `/sign-up` uses `AnimatePresence mode="wait"` with directional horizontal slide (`x: 16 * dirSign -> 0` on enter, `x: 0 -> -16 * dirSign` on exit, `220ms`, `MOTION_EASE.out`) and smooth `layout` height adaptation on the card container so the card never jumps abruptly!

### 7.2 Sign-In & Sign-Up Form Field Micro-Interactions

- **Input Focus Accent:** Subtle `1px -> 1.5px` pine border transition + soft focus halo (`box-shadow: 0 0 0 3px rgba(76, 91, 97, 0.14)`, `150ms`).
- **Password Show/Hide Toggle:** `Eye` / `EyeOff` crossfades with subtle `scale: 0.8 -> 1` (`140ms`).
- **Sign-Up Password Strength Meter:** 4 crisp `4px` segmented bars filling sequentially left-to-right (RTL-aware) via `scaleX: 0 -> 1` (`200ms`), shifting semantic palette smoothly (`--danger` -> `--warning` -> `--kkgs-slate` -> `--success`) paired with plain text label (`Weak`, `Fair`, `Good`, `Strong`).
- **Validation Error Feedback:**
  - Invalid field performs a crisp 3-cycle damped horizontal shake (`x: [0, -7, 6, -4, 2, 0]`, `320ms`).
  - Inline error message slides down cleanly (`opacity: 0 -> 1, y: -4 -> 0`, `160ms`) with `AlertCircle` icon (`--danger`) and `aria-live="polite"`.
- **Google OAuth Button (No Unlicensed Logo — Crisp Text + `ShieldCheck`/`Globe` Icon):**
  - On click: enters loading morph (`"Continuing with Google..."` + `<PixelLoader />`) while dimming sibling form controls to `opacity: 0.55` to indicate redirect in progress.

### 7.3 Sending OTP Animation Sequence (`<SendingOtpSequence />`)

Triggered the instant the user submits their email (Sign-In OTP, Sign-Up email verification, or Password Reset):

1. **Stage 1 — Button Lock & Dispatch (`0ms–260ms`):**
   - Submit button smoothly morphs text `"Send verification code"` -> `"Sending code..."` with leading `<PixelLoader />`.
   - Input field locks (`readOnly`, subtle `--muted-bg` tint) so user sees exact target email clearly.
2. **Stage 2 — Pixel Envelope Flight (`200ms–750ms`, during real Clerk API round-trip):**
   - Above the form slot (or replacing the card header illustration smoothly via `AnimatePresence`), the animated **Envelope Fly `<PixelSprite>`** steps at `12 fps` across a gentle upward parabolic arc (`x: [-18 * dirSign, 0, 22 * dirSign]`, `y: [6, -10, -4]`, `opacity: [0, 1, 1]`) leaving 3 crisp stepped pine/brass pixel trail dots behind it (`opacity: 0.6 -> 0` staggered `90ms`).
   - Simultaneously, a subtle circular ripple ring expands once from the card badge (`scale: 0.8 -> 1.45, opacity: 0.35 -> 0`, `550ms`, `MOTION_EASE.out`).
   - _Network-Truthful Rule:_ If the Clerk API takes `900ms`, the sprite loops gently in a calm hover bob (`y: [-3, 3, -3]`, `900ms`) until the server confirms `200 OK`. If Clerk returns an error (rate-limit / invalid email), animation aborts immediately (`120ms`), envelope swaps to `AlertCircle`, and error banner slides in with retry guidance.
3. **Stage 3 — Handoff to Verify OTP View (`on 200 OK`):**
   - Header morphs to `"Code sent to a***@domain.com"` with a brief `--success` check pulse (`scale: 0.7 -> 1.1 -> 1`, `260ms`) and editable `"Change email"` link.
   - Card smoothly height-transitions (`layout`, `MOTION_SPRING.gentle`) into the 6-digit Verify OTP view.
   - **Resend Cooldown Ring (`60s`):** Displays a compact `18px` circular SVG countdown ring (`stroke-dashoffset` draining smoothly over `60s`) beside `"Resend code in 59s"`. At `0s`, the ring dissolves and `"Resend code"` unlocks with a crisp `--kkgs-pine` text highlight pop.

### 7.4 Verify OTP Animation Sequence (`<VerifyOtpView />`)

Engineered for both single-digit typing and 1-tap clipboard/autofill pasting (`autocomplete="one-time-code"`):

1. **6-Box Staggered Entrance (`0ms–260ms`):**
   - All 6 OTP slots (`48px x 56px`, `border-radius: 10px`, `tabular-nums`, `22px` bold `Onest`, `inputMode="numeric"`, always LTR order `dir="ltr"` even inside Urdu RTL pages so 6-digit codes NEVER reverse!) enter with `30ms` stagger (`y: 10 -> 0, opacity: 0 -> 1, scale: 0.94 -> 1`, `200ms`, `MOTION_EASE.out`).
   - Box 0 autofocuses automatically with a gentle breathing vertical pine caret (`opacity: 1 -> 0.15 -> 1`, `1.0s` — strictly `1 Hz`).
2. **Per-Digit Typing Pop:**
   - Typing digit `i`:
     - Digit scales in crisply (`scale: 0.55 -> 1.08 -> 1, opacity: 0 -> 1`, `160ms`, `MOTION_SPRING.tactile`).
     - Box `i` border shifts `--line-strong` -> `--kkgs-pine` with a `120ms` micro-lift (`y: -2 -> 0`).
     - Active focus highlight frame glides cleanly from box `i` to box `i + 1` using `layoutId="otp-active-frame"` (`MOTION_SPRING.snappy`).
   - Backspace: digit exits cleanly (`scale: 1 -> 0.7, opacity: 1 -> 0`, `100ms`) and focus frame glides backward.
3. **Clipboard / SMS Paste Cascade:**
   - Pasting all 6 digits simultaneously triggers a rapid `25ms` wave pop across boxes `0 -> 5` (`scale: [0.85, 1.08, 1]`, `y: [4, -3, 0]`) followed immediately by automatic verification trigger (`150ms` after box 5 settles so the user visually confirms their code).
4. **Verifying State (API In-Flight):**
   - All 6 boxes lock softly (`opacity: 0.92`) while a smooth pine-to-brass scanning shimmer wave sweeps sequentially across boxes `0 -> 5` (`y: [0, -4, 0]`, `60ms` delay per box, repeating calmly every `900ms` until server responds).
   - Status caption below switches via `AnimatePresence` to `<PixelLoader /> + "Checking your code..."`.
5. **Verification Success Choreography (`on 200 OK`):**
   - **Cascade (`0ms–240ms`):** Boxes `0 -> 5` flash `--success-bg` (`#E4F1EA`) with `--success` (`#2F7A5C`) borders in a `35ms` left-to-right wave (`scale: [1, 1.06, 1]`).
   - **Seal (`240ms–550ms`):** The 6 boxes collapse gracefully (`opacity: 1 -> 0, scale: 0.95`, `180ms`) into a centered `<PixelSprite name="check" />` surrounded by an animated SVG circle draw (`pathLength: 0 -> 1`, `320ms`) and `"Verified — opening your workspace"` (`aria-live="polite"`).
   - **Handoff (`650ms`):** Navigates smoothly to the user's role-specific destination (`/app`, `/counter`, `/rider`, `/me`, etc.).
6. **Verification Error Choreography (`on 400 / Invalid / Expired`):**
   - Entire 6-box row executes a crisp horizontal damped shake (`x: [0, -10, 9, -6, 4, -2, 0]`, `360ms`) while all 6 borders turn `--danger` (`#A4473A`) with `--danger-bg` tint (`#F6E3DF`).
   - Plain-language error slides in below (`"That code did not match. Check your email or request a new one."`).
   - After `450ms`, boxes clear in a reverse `20ms` stagger (or stay selectable on single wrong digit) and refocus box 0 immediately so the user can retry without lifting hands off the keyboard.

### 7.5 Counter Device PIN Pad Lock Screen (`/counter/lock`)

- **Numeric Keys (`56px` targets):** Instant tactile press (`scale: 0.94`, `70ms`) + brief `--accent-soft` flash.
- **PIN Indicator Dots (4–6 slots):** Each entered digit pops a solid `--kkgs-pine` circle (`scale: 0.3 -> 1.15 -> 1`, `MOTION_SPRING.tactile`).
- **Wrong PIN:** Dots turn `--danger` and perform horizontal spring shake (`340ms`), displaying `"Incorrect PIN (3 tries left)"`.
- **5-Attempt Lockout (5 Minutes):** Keypad fades to `opacity: 0.4` (`pointer-events: none`), a calm amber lock banner drops in with a ticking SVG countdown ring showing exact remaining `MM:SS` lockout time.
- **Unlock Success:** Lock icon morphs into open `Unlock` + quick upward curtain dissolve (`220ms`) revealing the preserved live POS cart instantaneously.

---

## 8. DOMAIN-SPECIFIC SIGNATURE ANIMATIONS

Every domain animation respects `effectiveMode` (`FULL | REDUCED | OFF`) and `showDecorativeArt`:

1. **Khata Zero-Balance `PAID` Stamp (`<PaidStamp />`):**
   - Triggers **once** when a payment brings a customer's positive `PartyBalance` to exact `Rs 0`.
   - Crisp pixel rubber stamp (`border: 3px solid var(--success)`, `rotate: -6deg`, `Pixelify Sans`) slams onto the balance card from `scale: 2.2, opacity: 0, rotate: -14deg` -> `scale: 1, opacity: 1, rotate: -6deg` (`280ms`, `MOTION_EASE.stamp`), followed by a `2px` card micro-settle impact (`y: [0, 2, 0]`, `140ms`).
2. **Payment & Counter Checkout Success Check:**
   - Crisp SVG checkmark draws along `pathLength: 0 -> 1` (`320ms`, `MOTION_EASE.out`) inside a `--success-bg` circle alongside optional stepped coin-spin `<PixelSprite>` (`12 fps`, stops cleanly after 1 full rotation).
3. **Counter POS Cart Line Add / Remove / Reprice:**
   - New item line enters cart with compact vertical slide (`height: auto`, `opacity: 0 -> 1, y: -8 -> 0`, `160ms`, `MOTION_SPRING.snappy`).
   - Incrementing existing line briefly flashes the quantity badge with `--accent-soft` + `scale: [1, 1.18, 1]` (`160ms`).
   - Removing a line slides out horizontally (`x: 24 * dirSign, opacity: 0`, `150ms`) while a 5-second Undo toast rises smoothly from bottom.
   - Grand Total digits roll mechanically via `<AnimatedMoney />` odometer.
4. **Order Board Kanban (`/app/orders`):**
   - Moving an order card between columns (via drag OR keyboard `"Move to"` menu) uses shared `layoutId={order.id}` (`MOTION_SPRING.snappy`) so the card glides visibly into its destination column.
   - Newly arriving online order enters top of `New` column (`y: -14 -> 0, opacity: 0 -> 1`) and emits **one** gentle pine-brass border pulse (`700ms`, never infinite blink) + optional muted chime if enabled on device.
5. **Delivery Tracking Motorcycle Stepper (`/s/[slug]/track/[code]` & `/me/orders/[id]`):**
   - Horizontal (desktop) / vertical (mobile) progress line fills smoothly to active stage (`scaleX` / `scaleY`, `400ms`, `MOTION_EASE.out`).
   - When `status === 'OUT_FOR_DELIVERY'`, the stepped `<PixelSprite name="motorcycle" />` (`8 fps` rolling wheels, horizontally flipped in RTL via `scaleX(-1)`) glides along the track to the active milestone.
6. **Cash Counter Denomination Roll (`/counter/drawer`, `/app/delivery/cash`):**
   - Incrementing PKR notes (`5000`, `1000`, `500`, ...) smoothly rolls both row subtotal and grand counted total via `<AnimatedMoney />` while live variance badge crossfades cleanly between `--success-bg` (`Exact match Rs 0`) and `--warning-bg` (`Difference found: Rs X`).
7. **Attendance Check-In Tick (`/me/work`):**
   - Tapping `"Check in"` morphs button to `--success` while `<PixelSprite name="clock" />` ticks forward once (`12 fps`) and shift status chip pops in.
8. **Committee Draw Shuffle (`S09`, `/app/money/committee`):**
   - Displays a crisp slot-reel cycling through eligible member names decelerating exponentially over `1800ms` (`MOTION_EASE.out`) before locking onto the server-seeded winner with a subtle brass border highlight and immutable seed display. (In `REDUCED`/`OFF` mode: `200ms` fade straight to winner.)
9. **Overlays, Dialogs, Popovers & Toasts:**
   - **Dialog / AlertDialog:** Backdrop `opacity: 0 -> 1` (`160ms`); panel `scale: 0.96 -> 1, y: 6 -> 0, opacity: 0 -> 1` (`220ms`, `MOTION_EASE.out`).
   - **Popover / Dropdown / Tooltip:** Scales cleanly from trigger edge (`scale: 0.96 -> 1, y: ±4 -> 0, opacity: 0 -> 1`, `140ms`).
   - **Stacked Toasts:** Enter from bottom-end (desktop) / top-center (mobile) via `MOTION_SPRING.snappy`, smoothly reorder stack via `layout`, support horizontal swipe-to-dismiss (`drag="x"`, threshold `80px`), and display a thin draining auto-dismiss progress hairline that pauses on hover/focus.

---

## 9. DEVELOPER MOTION DEBUG PANEL (`Ctrl+Shift+M`) & TESTING

### 9.1 Motion Debug Panel (`<MotionDebugPanel />`)

Pressing `Ctrl+Shift+M` on any route (or opening from `/admin/design-system`) toggles a floating non-blocking diagnostics card (`z-index: 65`) showing:

- `OS prefers-reduced-motion`: `reduce` | `no-preference`
- `Saved User Setting`: `SYSTEM` | `FULL` | `REDUCED` | `OFF` (live 1-click switcher)
- `Effective Mode`: `FULL` | `REDUCED` | `OFF`
- `Device Profile`: `STANDARD` | `LOW_END` (lists exact trigger: `Save-Data`, `deviceMemory`, `battery`, `offline`)
- `WebGL Shader`: `ACTIVE (30fps)` | `PAUSED (hidden)` | `FALLBACK_CSS`
- `Decorative Art`: `ON` | `OFF`
- `Direction`: `LTR (en)` | `RTL (ur)`
- `Live Frame Meter`: Rolling 1-second FPS indicator + active Motion spring count.

### 9.2 Automated Animation & Performance Verification (CI & Playwright)

Include dedicated Playwright tests in `apps/web/e2e/motion.spec.ts`:

1. **Visible Default Motion Check:** Assert on `/sign-in` and `/admin/design-system` with standard viewport & `reducedMotion: 'no-preference'` that `<MotionProvider>` resolves `effectiveMode === 'FULL'` and transforms animate cleanly.
2. **OS Reduced-Motion Compliance & Override:** Emulate `page.emulateMedia({ reducedMotion: 'reduce' })` -> verify `effectiveMode === 'REDUCED'`, WebGL shader canvas falls back to `.paper-pine-fallback`, notice banner displays `"Use full animations"`, and clicking override switches `effectiveMode === 'FULL'`.
3. **Low-End Battery / Save-Data Downgrade:** Stub `navigator.connection.saveData = true` -> verify automatic Light Profile downgrade + visible `"Use full effects"` banner.
4. **Auth & OTP Choreography Test:** Run full Sign-In -> Send OTP -> Paste 6-digit OTP -> Verify Error shake -> Verify Success cascade in both `LTR (en)` and `RTL (ur)`, verifying OTP input boxes stay strictly `dir="ltr"` and zero horizontal overflow occurs at `360px` and `1440px`.
5. **Non-Blocking Input Guarantee:** Verify typing/scanning a barcode during `/counter` idle screen or during preloader dismisses animation immediately and registers the input on frame 1.
6. **Zero-Leak Cleanup:** Verify WebGL context releases (`loseContext` on unmount) and `requestAnimationFrame` count drops to `0` when navigating away from `/sign-in` or hiding the tab.

## 10. GEMINI AI CHATBOT & DISCORD DEV ALERT ANIMATIONS

All AI and Admin integration animations strictly obey the light **"Paper, Pine & Pixels"** palette, `effectiveMode` (`FULL | REDUCED | OFF`), `dirSign` (LTR/Urdu RTL), and zero-emoji rules.

### 10.1 AI Assistant Launcher & Slide-Over Drawer

- **Floating Launcher Pill (Storefront `/s/[slug]` & `/me`):**
  - Positioned `inset-inline-end: 16px`, `bottom: 84px` (clears mobile sticky cart bar and safe-area inset).
  - Resting state: crisp white card (`border: 1px solid var(--kkgs-pine)`, `--shadow-md`) with `lucide-react` `Sparkles` icon in `--kkgs-pine` and subtle `--brass` dot accent.
  - Entrance (`500ms` after page interactive so it never hurts LCP): `opacity: 0 -> 1, y: 12 -> 0, scale: 0.92 -> 1` (`260ms`, `MOTION_EASE.out`).
  - Hover: lifts `translateY(-2px)` (`150ms`); `Sparkles` rotates gently `0deg -> 12deg -> 0deg` (`280ms`). Press: `scale: 0.96` (`80ms`).
- **Chat Drawer (Desktop Side Sheet `420px` / Mobile `85dvh` Snap Bottom Sheet):**
  - Slides from logical `end` edge (desktop) or bottom (mobile) via `MOTION_SPRING.drawer`.
  - Quick Starter Chips stagger in (`30ms` apart, max 5 chips, `y: 8 -> 0, opacity: 0 -> 1`).

### 10.2 Message Bubbles, Tool-Call Status & Streaming Text Reveal

- **User Message Send:**
  - Enters from logical `end` (`x: 12 * dirSign -> 0, y: 6 -> 0, opacity: 0 -> 1`, `180ms`, `MOTION_EASE.out`) in `--kkgs-pine` pill with crisp white text.
- **Gemini Thinking & Live Tool-Calling Indicator (`<AiThinkingBar />`):**
  - Displays a stepped `<PixelSprite name="ledger-spark" />` (`8 fps`) beside a live status label morphing via `AnimatePresence mode="wait"` (`y: 6 -> 0` enter, `y: 0 -> -6` exit, `160ms`):
    - `"Thinking..."` -> `"Checking Khata ledger..."` -> `"Reading live stock..."` -> `"Drafting confirmation card..."`.
  - Thin `2px` indeterminate progress bar in `--accent-soft` with a `--kkgs-pine` traveling segment (`1.2s ease-in-out infinite`, paused in `REDUCED`/`OFF`).
- **Streaming Response Reveal:**
  - Assistant card expands smoothly without jarring jumps; newly flushed SSE sentences/chunks apply a light `120ms` opacity settle (`opacity: 0.35 -> 1`) — NEVER animate per-character layout transforms (prevents CPU spikes on 2 GB RAM phones and preserves Urdu Nastaliq ligature shaping!).
  - **Smart Auto-Scroll:** Follows streaming output smoothly ONLY while user is anchored near bottom (`< 48px` threshold); immediately yields control if the user scrolls upward to read earlier messages.
- **Source Citation Pills:**
  - Once stream finishes, compact clickable pills (`Khata Ledger`, `Today's Sales`, `Stock`) stagger in below the bubble (`y: 4 -> 0, opacity: 0 -> 1`, `40ms` stagger).

### 10.3 AI Action Confirmation Card (`<AiConfirmCard />`)

Rendered whenever Gemini proposes a write action (Udhaar, Payment, Price update, Expense, Reminder draft, WhatsApp order draft):

- **Entrance:** Crisp bordered card (`1.5px solid var(--kkgs-pine)`, `--paper` header strip, white body) springs in (`scale: 0.96 -> 1, y: 10 -> 0, opacity: 0 -> 1`, `240ms`, `MOTION_SPRING.snappy`).
- **Inline Edit Mode:** Clicking `"Edit"` smoothly expands editable integer-paisa/note fields via `layout` (`200ms`).
- **Confirm -> Execution Morph:**
  - Tapping `"Confirm"` triggers Button Loading Morph (`"Saving..."` + `<PixelLoader />`).
  - On `200 OK`: card border transitions to `--success` (`#2F7A5C`), action footer collapses smoothly into a verified stamp strip (`pathLength: 0 -> 1` SVG check + `"Saved · Ref #..."` + clickable `"View record"` link). If the confirmed payment zeroes a customer's khata balance, triggers compact `<PaidStamp />` pop inside the card.
  - On `Cancel`: card dims cleanly to `opacity: 0.65` with `"Cancelled — nothing was saved"` chip (`180ms`).

### 10.4 Storefront Inline Product Card & Discord Admin Test Ping

- **Storefront AI Product Mini-Card:** Horizontal snap carousel inside chat; tapping `"Add to Cart"` morphs button `"Add"` -> `Check` (`--success`, `200ms`) and nudges the floating Storefront Cart badge (`scale: [1, 1.18, 1]`, `180ms`).
- **Discord Dev Test Ping (`/admin/health`):** Clicking `"Send test dev alert"` launches the stepped `<PixelSprite name="envelope" />` (`12 fps`) horizontally (`x: 0 -> 24 * dirSign, opacity: 1 -> 0`, `320ms`), then swaps cleanly into a `--success-bg` telemetry badge (`"Delivered to #dukaan-health · 142ms"`).
