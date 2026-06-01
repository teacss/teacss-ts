import type { Theme } from "../types";

export const radius = {
  "1x": "calc(0.1875rem * var(--T-radius-factor,1))", // 3px
  "2x": "calc(0.25rem * var(--T-radius-factor,1))", // 4px
  "3x": "calc(0.375rem * var(--T-radius-factor,1))", // 6px
  "4x": "calc(0.5rem * var(--T-radius-factor,1))", // 8px
  "5x": "calc(0.75rem * var(--T-radius-factor,1))", // 12px
  "6x": "calc(1rem * var(--T-radius-factor,1))", // 16px
  "7x": "calc(1.25rem * var(--T-radius-factor,1))", // 20px
  "8x": "calc(1.5rem * var(--T-radius-factor,1))", // 24px
  "9x": "calc(2rem * var(--T-radius-factor,1))", // 32px
} satisfies Theme["radius"];
