import type { Arrayable, DynamicShortcut, PresetOptions, Rule, StaticShortcut } from "@teacss/core";

/** A named color palette: each color name → a step scale (`100…950`, see `themes/colors.ts`). */
export type ColorPalette = Record<string, Record<string, string>>;

export interface ThemeAnimation {
  keyframes?: Record<string, string>;
  durations?: Record<string, string>;
  timingFns?: Record<string, string>;
  properties?: Record<string, object>;
  iterations?: Record<string, string | number>;
  category?: Record<string, string>;
}

export interface Theme {
  /** Named color palette; each color is a 12-step scale `100…950` (#13, v00.32). */
  colors?: ColorPalette;
  breakpoint?: Record<string, string>;
  container?: Record<string, string>;
  spacing?: Record<string, string>;
  radius?: Record<string, string>;
  animation?: ThemeAnimation;
  /** Typography scales (#15) — camelCase keys; emitted vars kebab-case (`fontWeight` → `--font-weight-5x`). */
  fontFamily?: Record<string, string>;
  fontWeight?: Record<string, string>;
  fontSize?: Record<string, string>;
  lineHeight?: Record<string, string>;
  letterSpacing?: Record<string, string>;
  wordSpacing?: Record<string, string>;
  /** Shadow scales (#15): each entry is a list of shadow layers, emitted as `--shadow-*` / `--inset-shadow-*` / `--text-shadow-*` vars. */
  shadow?: Record<string, string[]>;
  insetShadow?: Record<string, string[]>;
  textShadow?: Record<string, string[]>;
  /** Filter scales (#15). */
  blur?: Record<string, string>;
  dropShadow?: Record<string, string[]>;
  /** Animation/transition timing scale (#15). Durations/delays use the time handler, no theme scale. */
  timing?: Record<string, string>;
  /**
   * Non-default mode color overrides (#16). `theme.colors` is the default mode;
   * each entry here (e.g. `dark`) overrides palette variables under the mode's
   * class ancestor (`.<mode>`, or the configured `dark`/`light` selector). Only
   * declare colors that differ. OS preference uses `@os-dark` / `@os-light`.
   */
  modes?: Record<string, { colors?: ColorPalette }>;
  /** The mode whose palette is `theme.colors` (need not appear in `modes`). @default "light" */
  defaultMode?: string;
  /** Root selector(s) used when emitting preflight CSS custom properties */
  preflightRoot?: Arrayable<string>;
  /** Additional CSS custom properties merged after the default theme-derived preflight variables */
  preflightBase?: Record<string, string | number>;
}

export type CustomRule = Rule<Theme>;
export type CustomShortcut = StaticShortcut | DynamicShortcut<Theme>;

/**
 * Per-mode ancestor selectors: mode name → selector. Any mode defaults to `.<mode>`
 * (so `dark` → `.dark`); override here, e.g. `{ dark: "[data-theme=dark]" }`.
 */
export type ModeSelectors = Record<string, string>;

export interface PresetStandardOptions extends PresetOptions {
  /** Override a mode's class-triggered ancestor selector (default `.<mode>`). */
  modeSelectors?: ModeSelectors;
  /** Emit the theme/reset preflight. `"on-demand"` emits only referenced theme vars. @default true */
  preflight?: boolean | "on-demand";
  /** Namespace for the engine's internal CSS variables. @default "T-" */
  variablePrefix?: string;
}
