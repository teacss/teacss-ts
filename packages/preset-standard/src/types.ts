import type { Arrayable, DynamicShortcut, PresetOptions, Rule, StaticShortcut } from "@teacss/core";

export interface Theme {
  aria?: Record<string, string>;
  data?: Record<string, string>;
  /** Named color palette; each color is a 12-step scale `01`–`12` (#13). */
  colors?: Record<string, Record<string, string>>;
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
}
