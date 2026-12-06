export type PixelSpriteName =
  | "ledger"
  | "coin"
  | "motorcycle"
  | "shop-front"
  | "key"
  | "envelope"
  | "check"
  | "clock"
  | "chart-bars"
  | "ledger-spark"
  | "box"
  | "bell";

export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: "pine" | "slate" | "brass" | "success" | "paper";
}

export const PIXEL_SPRITES: Record<PixelSpriteName, PixelRect[][]> = {
  ledger: [
    [
      { x: 3, y: 2, w: 10, h: 12, fill: "pine" },
      { x: 4, y: 3, w: 8, h: 10, fill: "paper" },
      { x: 5, y: 5, w: 6, h: 1, fill: "pine" },
      { x: 5, y: 7, w: 6, h: 1, fill: "slate" },
      { x: 5, y: 9, w: 4, h: 1, fill: "brass" },
    ],
    [
      { x: 3, y: 2, w: 10, h: 12, fill: "pine" },
      { x: 4, y: 3, w: 8, h: 10, fill: "paper" },
      { x: 5, y: 5, w: 6, h: 1, fill: "pine" },
      { x: 5, y: 7, w: 6, h: 1, fill: "brass" },
      { x: 9, y: 3, w: 3, h: 10, fill: "slate" },
    ],
  ],
  coin: [
    [
      { x: 5, y: 3, w: 6, h: 10, fill: "brass" },
      { x: 4, y: 5, w: 8, h: 6, fill: "brass" },
      { x: 7, y: 5, w: 2, h: 6, fill: "pine" },
    ],
    [
      { x: 7, y: 3, w: 2, h: 10, fill: "brass" },
      { x: 7, y: 5, w: 2, h: 6, fill: "pine" },
    ],
  ],
  motorcycle: [
    [
      { x: 2, y: 10, w: 3, h: 3, fill: "pine" },
      { x: 11, y: 10, w: 3, h: 3, fill: "pine" },
      { x: 4, y: 8, w: 7, h: 2, fill: "success" },
      { x: 9, y: 5, w: 2, h: 3, fill: "slate" },
      { x: 2, y: 6, w: 3, h: 2, fill: "brass" },
    ],
    [
      { x: 2, y: 10, w: 3, h: 3, fill: "slate" },
      { x: 11, y: 10, w: 3, h: 3, fill: "slate" },
      { x: 4, y: 7, w: 7, h: 2, fill: "success" },
      { x: 9, y: 4, w: 2, h: 3, fill: "pine" },
      { x: 2, y: 5, w: 3, h: 2, fill: "brass" },
    ],
  ],
  "shop-front": [
    [
      { x: 2, y: 3, w: 12, h: 3, fill: "pine" },
      { x: 3, y: 4, w: 2, h: 1, fill: "brass" },
      { x: 7, y: 4, w: 2, h: 1, fill: "brass" },
      { x: 11, y: 4, w: 2, h: 1, fill: "brass" },
      { x: 3, y: 6, w: 10, h: 8, fill: "slate" },
      { x: 4, y: 7, w: 4, h: 4, fill: "paper" },
      { x: 9, y: 8, w: 3, h: 6, fill: "pine" },
    ],
  ],
  key: [
    [
      { x: 3, y: 6, w: 4, h: 4, fill: "pine" },
      { x: 4, y: 7, w: 2, h: 2, fill: "paper" },
      { x: 7, y: 7, w: 6, h: 2, fill: "brass" },
      { x: 10, y: 9, w: 1, h: 2, fill: "brass" },
      { x: 12, y: 9, w: 1, h: 2, fill: "brass" },
    ],
  ],
  envelope: [
    [
      { x: 2, y: 4, w: 12, h: 8, fill: "pine" },
      { x: 3, y: 5, w: 10, h: 6, fill: "paper" },
      { x: 4, y: 6, w: 2, h: 1, fill: "brass" },
      { x: 10, y: 6, w: 2, h: 1, fill: "brass" },
      { x: 6, y: 7, w: 4, h: 1, fill: "pine" },
    ],
    [
      { x: 2, y: 3, w: 12, h: 8, fill: "pine" },
      { x: 3, y: 4, w: 10, h: 6, fill: "paper" },
      { x: 6, y: 6, w: 4, h: 1, fill: "success" },
    ],
  ],
  check: [
    [
      { x: 3, y: 8, w: 2, h: 2, fill: "success" },
      { x: 5, y: 10, w: 2, h: 2, fill: "success" },
      { x: 7, y: 8, w: 2, h: 2, fill: "success" },
      { x: 9, y: 6, w: 2, h: 2, fill: "success" },
      { x: 11, y: 4, w: 2, h: 2, fill: "success" },
    ],
  ],
  clock: [
    [
      { x: 4, y: 2, w: 8, h: 12, fill: "pine" },
      { x: 2, y: 4, w: 12, h: 8, fill: "pine" },
      { x: 4, y: 4, w: 8, h: 8, fill: "paper" },
      { x: 7, y: 5, w: 1, h: 4, fill: "pine" },
      { x: 7, y: 8, w: 3, h: 1, fill: "brass" },
    ],
    [
      { x: 4, y: 2, w: 8, h: 12, fill: "pine" },
      { x: 2, y: 4, w: 12, h: 8, fill: "pine" },
      { x: 4, y: 4, w: 8, h: 8, fill: "paper" },
      { x: 7, y: 5, w: 1, h: 4, fill: "pine" },
      { x: 5, y: 8, w: 3, h: 1, fill: "brass" },
    ],
  ],
  "chart-bars": [
    [
      { x: 2, y: 12, w: 12, h: 2, fill: "pine" },
      { x: 3, y: 8, w: 2, h: 4, fill: "slate" },
      { x: 7, y: 5, w: 2, h: 7, fill: "pine" },
      { x: 11, y: 3, w: 2, h: 9, fill: "brass" },
    ],
  ],
  "ledger-spark": [
    [
      { x: 7, y: 2, w: 2, h: 12, fill: "pine" },
      { x: 2, y: 7, w: 12, h: 2, fill: "pine" },
      { x: 4, y: 4, w: 2, h: 2, fill: "brass" },
      { x: 10, y: 10, w: 2, h: 2, fill: "brass" },
    ],
    [
      { x: 7, y: 3, w: 2, h: 10, fill: "brass" },
      { x: 3, y: 7, w: 10, h: 2, fill: "brass" },
      { x: 10, y: 4, w: 2, h: 2, fill: "pine" },
      { x: 4, y: 10, w: 2, h: 2, fill: "pine" },
    ],
  ],
  box: [
    [
      { x: 3, y: 4, w: 10, h: 9, fill: "pine" },
      { x: 4, y: 5, w: 8, h: 7, fill: "paper" },
      { x: 6, y: 5, w: 4, h: 2, fill: "brass" },
    ],
  ],
  bell: [
    [
      { x: 6, y: 3, w: 4, h: 2, fill: "pine" },
      { x: 4, y: 5, w: 8, h: 5, fill: "pine" },
      { x: 3, y: 10, w: 10, h: 2, fill: "brass" },
      { x: 7, y: 12, w: 2, h: 2, fill: "pine" },
    ],
  ],
};
