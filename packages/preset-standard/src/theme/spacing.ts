import type { Theme } from "../types";

export const spacing = {
  // Base unit for numeric tokens (`p:4` → calc(var(--spacing) * 4)). `DEFAULT`
  // is a passthrough key compiled to the bare `--spacing` variable (not
  // `--spacing-DEFAULT`), per the theme-variable convention.
  DEFAULT: "0.25rem", // 4px
  "1x": "0.25rem", // 4px
  "2x": "0.5rem", // 8px
  "3x": "0.75rem", // 12px
  "4x": "1rem", // 16px
  "5x": "1.5rem", // 24px
  "6x": "2rem", // 32px
  "7x": "2.5rem", // 40px
  "8x": "3rem", // 48px
  "9x": "4rem", // 64px
} satisfies Theme["spacing"];
