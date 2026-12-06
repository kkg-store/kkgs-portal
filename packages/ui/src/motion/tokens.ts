export const MOTION_DURATION = {
  instant: 0.08,
  fast: 0.15,
  base: 0.25,
  slow: 0.4,
  page: 0.5,
  preloader: 1.1,
} as const;

export const MOTION_EASE = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  stamp: [0.34, 1.45, 0.64, 1] as const,
  linear: [0, 0, 1, 1] as const,
} as const;

export const MOTION_SPRING = {
  snappy: { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.8 },
  gentle: { type: "spring" as const, stiffness: 180, damping: 24, mass: 1.0 },
  drawer: { type: "spring" as const, stiffness: 320, damping: 34, mass: 0.9 },
  tactile: { type: "spring" as const, stiffness: 520, damping: 30, mass: 0.6 },
  shake: { type: "spring" as const, stiffness: 700, damping: 18, mass: 0.5 },
} as const;

export const MOTION_STAGGER = {
  tight: 0.03,
  base: 0.04,
  section: 0.07,
  maxItems: 8,
} as const;

export const PIXEL_FPS = {
  idle: 6,
  active: 8,
  crisp: 12,
} as const;
