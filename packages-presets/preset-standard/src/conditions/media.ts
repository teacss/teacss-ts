/**
 * Media-feature & direction conditions for the `@` condition axis (feature #06).
 *
 * Media features wrap the rule in an at-rule (`parent`); direction is an ancestor
 * attribute (`prefix`), per v00 §条件词汇:
 *   dark / light       -> @media (prefers-color-scheme: …)   [or .dark / .light when class-triggered]
 *   motion-reduce      -> @media (prefers-reduced-motion: reduce)
 *   contrast-more      -> @media (prefers-contrast: more)
 *   forced-colors      -> @media (forced-colors: active)
 *   portrait           -> @media (orientation: portrait)
 *   print              -> @media print
 *   starting           -> @starting-style
 *   rtl / ltr          -> [dir="rtl"] … / [dir="ltr"] …
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";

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

  // OS color scheme as an always-media query (distinct from `dark`/`light`, which
  // follow the `modeTrigger` class/media strategy).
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
   * How `@dark` / `@light` are triggered.
   * - `media` (default): `@media (prefers-color-scheme: …)` — independently verifiable.
   * - `class`: `.dark` / `.light` ancestor — aligns with the mode system (#16).
   */
  dark?: "media" | "class";
}

/** Create the media-feature + direction resolver, honoring the dark-mode strategy. */
export function createMediaConditionResolver(options: MediaConditionOptions = {}): ConditionResolver {
  const darkStrategy = options.dark ?? "media";

  return (cond: ParsedCondition): ResolvedCondition | undefined => {
    if (cond.kind !== "named") return undefined;
    const value = cond.value;

    if (value === "dark" || value === "light") {
      if (darkStrategy === "class") return { prefix: `.${value} ` };
      return { parent: `@media (prefers-color-scheme: ${value})` };
    }

    const feature = MEDIA_FEATURES[value];
    if (feature) return { parent: feature };

    const dir = DIRECTIONS[value];
    if (dir) return { prefix: dir };

    return undefined;
  };
}

/** Default media resolver (media-triggered dark). */
export const mediaConditionResolver: ConditionResolver = createMediaConditionResolver();
