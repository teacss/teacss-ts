import type { Arrayable, DynamicShortcut, PresetOptions, Rule, StaticShortcut } from "@teacss/core";
import type { CompileClassOptions } from "./transformers/compile-class";

/** A named color palette: each color name -> a step scale (`100...950`, see `themes/colors.ts`). */
export type ColorPalette = Record<string, Record<string, string>>;
/** Semantic color roles emitted as `--color-<role>` variables. */
export type SemanticColors = Record<string, string | number>;

export interface ThemeAnimation {
  keyframes?: Record<string, string>;
  durations?: Record<string, string>;
  timingFns?: Record<string, string>;
  iterations?: Record<string, string | number>;
  category?: Record<string, string>;
}

export interface Theme {
  /** Named color palette; each color is a 12-step `100...950` scale. */
  colors?: ColorPalette;
  /** Semantic color roles such as `background`, `foreground`, `border`, and `emphasis`. */
  semanticColors?: SemanticColors;
  breakpoint?: Record<string, string>;
  container?: Record<string, string>;
  spacing?: Record<string, string>;
  radius?: Record<string, string>;
  animation?: ThemeAnimation;
  /** Typography scales use camelCase keys and emit kebab-case variables (`fontWeight` → `--font-weight-5x`). */
  fontFamily?: Record<string, string>;
  fontWeight?: Record<string, string>;
  fontSize?: Record<string, string>;
  lineHeight?: Record<string, string>;
  letterSpacing?: Record<string, string>;
  wordSpacing?: Record<string, string>;
  /** Shadow scales contain layer lists emitted as `--shadow-*`, `--inset-shadow-*`, or `--text-shadow-*` variables. */
  shadow?: Record<string, string[]>;
  insetShadow?: Record<string, string[]>;
  textShadow?: Record<string, string[]>;
  /** Filter theme scales. */
  blur?: Record<string, string>;
  dropShadow?: Record<string, string[]>;
  /** Animation/transition timing scale. Durations and delays use the time handler instead of a theme scale. */
  timing?: Record<string, string>;
  /**
   * Non-default mode color overrides. `theme.colors` and
   * `theme.semanticColors` are the default mode; each entry here (e.g. `dark`)
   * overrides color variables under the mode's class ancestor (`.<mode>`, or the
   * configured `dark`/`light` selector). Only declare values that differ. OS
   * preference uses `@os-dark` / `@os-light`.
   */
  modes?: Record<string, { colors?: ColorPalette; semanticColors?: SemanticColors }>;
  /** The mode whose palette is `theme.colors` (need not appear in `modes`). @default "light" */
  defaultMode?: string;
  /**
   * Named theme variants (`@custom theme <name>`): subtree-scoped variable
   * overrides emitted under `:where(.theme-<name>)` after the base and mode
   * blocks. The bare `theme-<name>` class activates one. A variant may only
   * override values the base theme declares — `@teacss/config` enforces that
   * contract for entry-declared variants.
   */
  themes?: Record<string, ThemeVariant>;
  /** Root selector(s) used when emitting preflight CSS custom properties */
  preflightRoot?: Arrayable<string>;
  /** Additional CSS custom properties merged after the default theme-derived preflight variables */
  preflightBase?: Record<string, string | number>;
}

/**
 * One named theme variant: the scalar scales plus color-only mode overrides
 * (entry-authored variants carry only `dark`). Structural records, mode
 * bookkeeping, and preflight options stay top-level-theme-only.
 */
export interface ThemeVariant extends Omit<Theme, "animation" | "modes" | "defaultMode" | "themes" | "preflightRoot" | "preflightBase"> {
  modes?: Record<string, { colors?: ColorPalette; semanticColors?: SemanticColors }>;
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
  /**
   * Container sizes for the `@container-*` conditions, merged over the default
   * scale (`sm` 24rem … `2xl` 42rem), e.g. `{ sm: "30rem", card: "20rem" }`.
   * Unrelated to the `theme.container` sizing scale (`1c…9c`).
   */
  containers?: Record<string, string>;
  /** Emit the theme/reset preflight. `"on-demand"` emits vars referenced by utilities or the reset itself. @default true */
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
