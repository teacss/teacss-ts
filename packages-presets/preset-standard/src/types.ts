import type { Arrayable, DynamicShortcut, PresetOptions, Rule, StaticShortcut } from "@teacss/core";

/** A named color palette: each color name → a step scale (`100…950`, see `themes/colors.ts`). */
export type ColorPalette = Record<string, Record<string, string>>;

export interface ThemeAnimation {
  keyframes?: Record<string, string>;
  durations?: Record<string, string>;
  timingFns?: Record<string, string>;
  properties?: Record<string, object>;
  counts?: Record<string, string | number>;
  category?: Record<string, string>;
}

export interface Theme {
  aria?: Record<string, string>;
  data?: Record<string, string>;
  /** Named color palette; each color is a 12-step scale `100…950` (#13, v00.32). */
  colors?: ColorPalette;
  breakpoint?: Record<string, string>;
  container?: Record<string, string>;
  spacing?: Record<string, string>;
  radius?: Record<string, string>;
  animation?: ThemeAnimation;
  /** Typography scales (#15) — hyphenated keys so vars read as `--font-weight-5x`, etc. */
  "font-family"?: Record<string, string>;
  "font-weight"?: Record<string, string>;
  "font-size"?: Record<string, string>;
  "line-height"?: Record<string, string>;
  "letter-spacing"?: Record<string, string>;
  "word-spacing"?: Record<string, string>;
  /** Shadow scales (#15): each entry is a list of shadow layers, emitted as `--shadow-*` / `--inset-shadow-*` / `--text-shadow-*` vars. */
  shadow?: Record<string, string[]>;
  "inset-shadow"?: Record<string, string[]>;
  "text-shadow"?: Record<string, string[]>;
  /** Filter scales (#15). */
  blur?: Record<string, string>;
  dropShadow?: Record<string, string[]>;
  /** Animation/transition timing scale (#15). Durations/delays use the time handler, no theme scale. */
  timing?: Record<string, string>;
  /**
   * Non-default mode color overrides (#16). `theme.colors` is the default mode;
   * each entry here (e.g. `dark`) overrides palette variables under a media query
   * or a class, per `modeTrigger`. Only declare colors that differ.
   */
  modes?: Record<string, { colors?: ColorPalette }>;
  /**
   * How non-default modes are triggered (#16).
   * - `class` (default): `.<mode>` ancestor overrides the variables.
   * - `media`: `@media (prefers-color-scheme: <mode>)` overrides them.
   */
  modeTrigger?: "class" | "media";
  /** The mode whose palette is `theme.colors` (need not appear in `modes`). @default "light" */
  defaultMode?: string;
  /** Root selector(s) used when emitting preflight CSS custom properties */
  preflightRoot?: Arrayable<string>;
  /** Additional CSS custom properties merged after the default theme-derived preflight variables */
  preflightBase?: Record<string, string | number>;
}

export type CustomRule = Rule<Theme>;
export type CustomShortcut = StaticShortcut | DynamicShortcut<Theme>;

export interface DarkModeSelectors {
  light?: string;
  dark?: string;
}

export interface PresetStandardOptions extends PresetOptions {
  dark?: "class" | "media" | DarkModeSelectors;
  prefix?: string | string[];
  preflight?: boolean | "on-demand";
  important?: boolean;
  variablePrefix?: string;
  arbitraryVariants?: boolean;
  shortcuts?: CustomShortcut[];
}
