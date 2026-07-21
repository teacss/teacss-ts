/**
 * Media-feature and direction conditions for the `@` condition axis.
 *
 * Media features wrap the rule in an at-rule (`parent`); direction is an ancestor
 * attribute selector (`prefix`):
 *   dark / light       -> .dark / .light ancestor (class)   [OS preference: @os-dark / @os-light]
 *   motion-reduce      -> @media (prefers-reduced-motion: reduce)
 *   contrast-more      -> @media (prefers-contrast: more)
 *   forced-colors      -> @media (forced-colors: active)
 *   portrait           -> @media (orientation: portrait)
 *   print              -> @media print
 *   starting           -> @starting-style
 *   rtl / ltr          -> [dir="rtl"] … / [dir="ltr"] …
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import type { ModeSelectors } from "../types";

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

/** Direction conditions → ancestor `[dir=…]` prefix. */
export const DIRECTIONS: Record<string, string> = {
  rtl: '[dir="rtl"] ',
  ltr: '[dir="ltr"] ',
};

export interface MediaConditionOptions {
  /**
   * Per-mode ancestor selectors for the class-triggered `@dark` / `@light` (and the
   * matching mode color overrides). OS preference uses `@os-dark` / `@os-light` instead.
   * Any mode defaults to `.<mode>`.
   */
  modeSelectors?: ModeSelectors;
}

/** Resolve a mode's ancestor selector. `dark`/`light` honor the configured selector; any other mode uses `.<mode>`. */
export function modeSelector(mode: string, selectors?: ModeSelectors): string {
  if (mode === "dark") return getOwn(selectors, "dark") ?? ".dark";
  if (mode === "light") return getOwn(selectors, "light") ?? ".light";
  return `.${mode}`;
}

/** Create the media-feature + direction resolver. `@dark`/`@light` are always class-triggered. */
export function createMediaConditionResolver(options: MediaConditionOptions = {}): ConditionResolver {
  return (cond: ParsedCondition): ResolvedCondition | undefined => {
    if (cond.kind !== "named") return undefined;
    const value = cond.value;

    if (value === "dark" || value === "light") return { prefix: `${modeSelector(value, options.modeSelectors)} ` };

    const feature = getOwn(MEDIA_FEATURES, value);
    if (feature) return { parent: feature };

    const dir = getOwn(DIRECTIONS, value);
    if (dir) return { prefix: dir };

    return undefined;
  };
}

/** Default media resolver (`@dark`/`@light` → `.dark`/`.light`). */
export const mediaConditionResolver: ConditionResolver = createMediaConditionResolver();
