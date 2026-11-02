import { breakpoint } from "../themes/breakpoint";

export type BreakpointMap = Record<string, string>;
export type ContainerMap = Record<string, string>;

export const ROOT_CONDITION_AXES: Record<string, "appearance" | "surface"> = {
  dark: "appearance",
  light: "appearance",
  "surface-hairline": "surface",
  "surface-layered": "surface",
};

/** Default viewport breakpoints = the preset's `theme.breakpoint` (single source). */
export const DEFAULT_BREAKPOINTS: BreakpointMap = breakpoint;

/** Default container sizes for the `@container-*` conditions (overridable via the preset `containers` option). */
export const DEFAULT_CONTAINERS: ContainerMap = {
  sm: "24rem",
  md: "28rem",
  lg: "32rem",
  xl: "36rem",
  "2xl": "42rem",
};

/** Static media-feature names → their at-rule parent. */
export const MEDIA_FEATURES: Record<string, string> = {
  "motion-reduce": "@media (prefers-reduced-motion: reduce)",
  "motion-safe": "@media (prefers-reduced-motion: no-preference)",
  "contrast-more": "@media (prefers-contrast: more)",
  "contrast-less": "@media (prefers-contrast: less)",
  "forced-colors": "@media (forced-colors: active)",
  portrait: "@media (orientation: portrait)",
  landscape: "@media (orientation: landscape)",
  print: "@media print",
  starting: "@starting-style",

  // OS color scheme as an always-media query (distinct from the class-triggered `dark`/`light`).
  "os-dark": "@media (prefers-color-scheme: dark)",
  "os-light": "@media (prefers-color-scheme: light)",
  // reduced transparency
  "transparency-safe": "@media (prefers-reduced-transparency: no-preference)",
  "transparency-reduce": "@media (prefers-reduced-transparency: reduce)",
  // pointer / hover capabilities — atomic features, compose freely (e.g. `@pointer-fine`)
  // `@hover` itself stays the bare `:hover` CSS names; gate it with
  // `@hover@hover-hover` where touch's sticky hover matters.
  "hover-hover": "@media (hover: hover)",
  "hover-none": "@media (hover: none)",
  "any-hover-hover": "@media (any-hover: hover)",
  "any-hover-none": "@media (any-hover: none)",
  "pointer-coarse": "@media (pointer: coarse)",
  "pointer-fine": "@media (pointer: fine)",
  "pointer-none": "@media (pointer: none)",
  "any-pointer-coarse": "@media (any-pointer: coarse)",
  "any-pointer-fine": "@media (any-pointer: fine)",
  "any-pointer-none": "@media (any-pointer: none)",
  touch: "@media (hover: none) and (pointer: coarse)",
  stylus: "@media (hover: none) and (pointer: fine)",
  // misc environment
  "inverted-colors": "@media (inverted-colors: inverted)",
  noscript: "@media (scripting: none)",
};

/** Direction conditions → a guard on the styled element, so `dir` may sit on it or on any ancestor, including a relational context. */
export const DIRECTIONS: Record<string, string> = {
  rtl: ':is([dir="rtl"],[dir="rtl"] *)',
  ltr: ':is([dir="ltr"],[dir="ltr"] *)',
};

/** Named pseudo-classes → their CSS selector suffix. */
export const PSEUDO_CLASSES: Record<string, string> = {
  // interactions
  hover: ":hover",
  focus: ":focus",
  "focus-visible": ":focus-visible",
  "focus-within": ":focus-within",
  active: ":active",
  visited: ":visited",
  target: ":target",

  // forms
  checked: ":checked",
  disabled: ":disabled",
  enabled: ":enabled",
  required: ":required",
  optional: ":optional",
  valid: ":valid",
  invalid: ":invalid",
  "user-valid": ":user-valid",
  "user-invalid": ":user-invalid",
  "in-range": ":in-range",
  "out-of-range": ":out-of-range",
  "read-only": ":read-only",
  "read-write": ":read-write",
  default: ":default",
  indeterminate: ":indeterminate",
  "placeholder-shown": ":placeholder-shown",
  autofill: ":autofill",

  // content / structural
  empty: ":empty",
  root: ":root",
  first: ":first-child",
  last: ":last-child",
  only: ":only-child",
  odd: ":nth-child(odd)",
  even: ":nth-child(even)",
  "first-of-type": ":first-of-type",
  "last-of-type": ":last-of-type",
  "only-of-type": ":only-of-type",
};

/** Named state aliases that compile to an attribute selector rather than a pseudo-class. */
export const STATE_ATTRS: Record<string, string> = {
  open: "[open]",
  inert: "[inert]",
};

/** Functional pseudo-classes that take an `An+B`-style argument via `name-[…]`. */
export const PSEUDO_FUNCTIONS: Record<string, string> = {
  nth: ":nth-child",
  "nth-last": ":nth-last-child",
  "nth-of-type": ":nth-of-type",
  "nth-last-of-type": ":nth-last-of-type",
};
