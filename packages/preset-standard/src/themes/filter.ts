import type { Theme } from "../types";

/** Filter scales (#15). `blur` lengths and `drop-shadow` layer lists. */
export const blur = {
  "1x": "0.25rem",
  "2x": "0.5rem",
  "3x": "0.75rem",
  "4x": "1rem",
  "5x": "1.5rem",
  "6x": "2rem",
} satisfies Record<string, string>;

export const dropShadow = {
  DEFAULT: ["0 1px 2px rgb(0 0 0 / 0.1)", "0 1px 1px rgb(0 0 0 / 0.06)"],
  "1x": ["0 1px 1px rgb(0 0 0 / 0.05)"],
  "2x": ["0 1px 2px rgb(0 0 0 / 0.15)"],
  "3x": ["0 3px 3px rgb(0 0 0 / 0.12)"],
  "4x": ["0 4px 4px rgb(0 0 0 / 0.15)"],
  "5x": ["0 9px 7px rgb(0 0 0 / 0.1)"],
} satisfies Record<string, string[]>;
