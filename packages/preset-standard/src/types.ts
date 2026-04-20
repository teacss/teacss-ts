import type { Arrayable, DynamicRecipe, DynamicShortcut, PresetOptions, Rule, StaticRecipe, StaticShortcut } from "@teacss/core";

export interface Theme {
  aria?: Record<string, string>;
  data?: Record<string, string>;
  breakpoint?: Record<string, string>;
  container?: Record<string, string>;
  spacing?: Record<string, string>;
  radius?: Record<string, string>;
  /** Root selector(s) used when emitting preflight CSS custom properties */
  preflightRoot?: Arrayable<string>;
  /** Additional CSS custom properties merged after the default theme-derived preflight variables */
  preflightBase?: Record<string, string | number>;
}

export type CustomRule = Rule<Theme>;
export type CustomShortcut = StaticShortcut | DynamicShortcut<Theme>;
export type CustomRecipe = StaticRecipe | DynamicRecipe<Theme>;

export interface DarkModeSelectors {
  light?: string;
  dark?: string;
}

export interface PresetStandardOptions extends PresetOptions {
  dark?: "class" | "media" | DarkModeSelectors;
  prefix?: string | string[];
  preflight?: boolean | "on-demand";
  important?: boolean | string;
  variablePrefix?: string;
  arbitraryVariants?: boolean;
  shortcuts?: CustomShortcut[];
  recipes?: CustomRecipe[];
}
