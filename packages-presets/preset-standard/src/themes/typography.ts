/**
 * Typography theme scales. Hyphenated group keys make the emitted CSS
 * variables read naturally (`--font-weight-5x`, `--font-size-3x`, …).
 */

// IBM Plex leads each stack as the design default; loading the font files is
// the consumer's choice, and the system stack behind it serves until then.
export const fontFamily = {
  sans: "'IBM Plex Sans', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Source Han Sans SC', 'Noto Sans CJK SC', ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'",
  // `classic` (not `serif`) so the theme key doesn't shadow the W3C `serif` generic family.
  classic: "'IBM Plex Serif', ui-serif, Georgia, Cambria, 'Times New Roman', Times, serif",
  mono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', monospace",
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
} satisfies Record<string, string>;

// Optical-tracking ladder: `letter-spacing:Nx` pairs with `font-size:Nx`, so
// larger steps are TIGHTER (display sizes track tighter). This is not a width
// ladder — for width-ordered intent use `tighter`/`tight`/`wide`/`wider`.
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
