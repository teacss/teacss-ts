/**
 * Typography theme scales (#15). Hyphenated group keys so the emitted CSS
 * variables read naturally (`--font-weight-5x`, `--font-size-3x`, …).
 * Source: teasim typography theme.
 */

export const fontFamily = {
  sans: "ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'",
  // `classic` (not `serif`) so the theme key doesn't shadow the W3C `serif` generic family.
  classic: "ui-serif, Georgia, Cambria, 'Times New Roman', Times, serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
} satisfies Record<string, string>;

export const fontWeight = {
  "1x": "100",
  "2x": "200",
  "3x": "300",
  "4x": "400",
  "5x": "500",
  "6x": "600",
  "7x": "700",
  "8x": "800",
  "9x": "900",
} satisfies Record<string, string>;

export const fontSize = {
  "1x": "0.75rem",
  "2x": "0.875rem",
  "3x": "1rem",
  "4x": "1.125rem",
  "5x": "1.25rem",
  "6x": "1.5rem",
  "7x": "1.75rem",
  "8x": "2.25rem",
  "9x": "3.75rem",
} satisfies Record<string, string>;

export const lineHeight = {
  "1x": "1rem",
  "2x": "1.25rem",
  "3x": "1.5rem",
  "4x": "1.625rem",
  "5x": "1.75rem",
  "6x": "1.875rem",
  "7x": "2.25rem",
  "8x": "2.5rem",
  "9x": "3.75rem",
  tight: "1.25",
  dense: "1.375",
  basic: "1.5",
  loose: "1.625",
  spacy: "1.75",
  roomy: "2",
} satisfies Record<string, string>;

export const letterSpacing = {
  "1x": "0.0025em",
  "2x": "0em",
  "3x": "0em",
  "4x": "-0.0025em",
  "5x": "-0.005em",
  "6x": "-0.00625em",
  "7x": "-0.0075em",
  "8x": "-0.01em",
  "9x": "-0.025em",
  packed: "-0.06em",
  snugly: "-0.05em",
  narrow: "-0.025em",
  normal: "0em",
  spaced: "0.025em",
  looser: "0.05em",
  widest: "0.1em",
} satisfies Record<string, string>;

export const wordSpacing = {
  "1x": "-0.05em",
  "2x": "-0.025em",
  "3x": "-0.0125em",
  "4x": "-0.00625em",
  "5x": "0em",
  "6x": "0.00625em",
  "7x": "0.0125em",
  "8x": "0.025em",
  "9x": "0.05em",
} satisfies Record<string, string>;
