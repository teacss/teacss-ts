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

import { escapeSelector, type ConditionResolver, type ParsedCondition, type ResolvedCondition } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import type { ModeSelectors } from "../types";
import { DIRECTIONS, MEDIA_FEATURES } from "./vocabulary";

export { DIRECTIONS, MEDIA_FEATURES } from "./vocabulary";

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
  return `.${escapeSelector(mode)}`;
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
