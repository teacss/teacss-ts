import type { Arrayable, DynamicShortcut, PresetOptions, Rule, StaticShortcut } from "@teacss/core";
import type { CompileClassOptions } from "./transformers/compile-class";

/** A named color palette: each color name -> a step scale (`100...950`, see `themes/colors.ts`). */
export type PaletteColors = Record<string, Record<string, string>>;
/** Semantic color roles emitted as `--color-<role>` variables. */
export type SemanticColors = Record<string, string | number>;

export interface ThemeAnimation {
  keyframes?: Record<string, string>;
  durations?: Record<string, string>;
  timingFns?: Record<string, string>;
  properties?: Record<string, object>;
  iterations?: Record<string, string | number>;
  category?: Record<string, string>;
}

export interface Theme {
  /** Named color palette; each color is a 12-step scale `100...950` (#13, v00.32). */
  paletteColors?: PaletteColors;
  /** Semantic color roles such as `background`, `foreground`, `panel`, and `border`. */
  semanticColors?: SemanticColors;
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
   * Non-default mode color overrides (#16). `theme.paletteColors` and
   * `theme.semanticColors` are the default mode; each entry here (e.g. `dark`)
   * overrides color variables under the mode's class ancestor (`.<mode>`, or the
   * configured `dark`/`light` selector). Only declare values that differ. OS
   * preference uses `@os-dark` / `@os-light`.
   */
  modes?: Record<string, { paletteColors?: PaletteColors; semanticColors?: SemanticColors }>;
  /** The mode whose palette is `theme.paletteColors` (need not appear in `modes`). @default "light" */
  defaultMode?: string;
  /** Root selector(s) used when emitting preflight CSS custom properties */
  preflightRoot?: Arrayable<string>;
  /** Additional CSS custom properties merged after the default theme-derived preflight variables */
  preflightBase?: Record<string, string | number>;
}

export type CustomRule = Rule<Theme>;
export type CustomShortcut = StaticShortcut | DynamicShortcut<Theme>;

/** Ancestor selectors for the class-triggered `dark` / `light` modes. @default `.dark` / `.light` */
export interface ModeSelectors {
  dark?: string;
  light?: string;
}

export interface PresetStandardOptions extends PresetOptions {
  /** Override the `dark` / `light` ancestor selectors, e.g. `{ dark: "[data-theme=dark]" }`. */
  modeSelectors?: ModeSelectors;
  /** Emit the theme/reset preflight. `"on-demand"` emits only referenced theme vars. @default true */
  preflight?: boolean | "on-demand";
  /** Namespace for the engine's internal CSS variables. @default "T-" */
  variablePrefix?: string;
  /**
   * Compile `:css: tok…` strings into a single hashed shortcut class
   * (`transformerCompileClass`). `false` disables it; an object passes options.
   * Runs in the vite & cli pipelines (not rsbuild's direct-transform path).
   * @default true
   */
  compileClass?: boolean | CompileClassOptions;
}
