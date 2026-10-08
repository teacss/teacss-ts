import type { Theme } from "../types";

export const spacing = {
  // Base unit for numeric tokens (`p:4` → calc(var(--spacing) * 4)). `DEFAULT`
  // is a passthrough key compiled to the bare `--spacing` variable (not
  // `--spacing-DEFAULT`), per the theme-variable convention.
  DEFAULT: "0.25rem", // 4px; the only distance knob, override on html
  "1x": "var(--spacing)", // 4px
  "2x": "calc(var(--spacing) * 2)", // 8px
  "3x": "calc(var(--spacing) * 3)", // 12px
  "4x": "calc(var(--spacing) * 4)", // 16px
  "5x": "calc(var(--spacing) * 6)", // 24px
  "6x": "calc(var(--spacing) * 8)", // 32px
  "7x": "calc(var(--spacing) * 10)", // 40px
  "8x": "calc(var(--spacing) * 12)", // 48px
  "9x": "calc(var(--spacing) * 16)", // 64px
} satisfies Theme["spacing"];
