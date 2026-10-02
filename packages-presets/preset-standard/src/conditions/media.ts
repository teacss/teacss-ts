/**
 * Media-feature and direction conditions for the `@` condition axis.
 *
 * Media features wrap the rule in an at-rule (`parent`); direction is an ancestor
 * attribute selector (`prefix`):
 *   dark / light       -> root data-css-appearance selectors [OS preference: @os-dark / @os-light]
 *   motion-reduce      -> @media (prefers-reduced-motion: reduce)
 *   contrast-more      -> @media (prefers-contrast: more)
 *   forced-colors      -> @media (forced-colors: active)
 *   portrait           -> @media (orientation: portrait)
 *   print              -> @media print
 *   starting           -> @starting-style
 *   rtl / ltr          -> [dir="rtl"] … / [dir="ltr"] …
 */

import { type ConditionResolver, type ParsedCondition, type ResolvedCondition } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import { modeConditionSuffix, rootModeSelector } from "../context";
import type { ModeSelectors } from "../types";
import { DIRECTIONS, MEDIA_FEATURES } from "./vocabulary";

export { DIRECTIONS, MEDIA_FEATURES } from "./vocabulary";

export interface MediaConditionOptions {
  /**
   * Optional html aliases for `@dark` / `@light` and their color mappings.
   * Canonical `data-css-appearance` markers always take precedence. OS preference uses
   * `@os-dark` / `@os-light`.
   */
  modeSelectors?: ModeSelectors;
}

/** Resolve the page root, including configured aliases for dark/light. */
export function modeSelector(mode: string, selectors?: ModeSelectors): string {
  return rootModeSelector(mode, selectors);
}

/** Create the media-feature and direction resolver, with root appearance selection. */
export function createMediaConditionResolver(options: MediaConditionOptions = {}): ConditionResolver {
  return (cond: ParsedCondition, context): ResolvedCondition | undefined => {
    if (cond.kind !== "named") return undefined;
    const value = cond.value;

    if (value === "dark" || value === "light") {
      const modes = context.conditions.filter((condition) => condition.kind === "named" && (condition.value === "dark" || condition.value === "light"));
      // Core probes a cloned positive condition to reserve unsupported negations.
      if (modes.includes(cond) && modes[0] !== cond) return {};
      if (modes.some((condition) => condition.value !== value)) return { combinator: ":not(*)" };
      // The final-target slot follows arbitrary selector wrappers and precedes
      // pseudo-elements. A subject suffix could be swallowed by :where() or :not().
      return { combinator: modeConditionSuffix(value, options.modeSelectors) };
    }

    const feature = getOwn(MEDIA_FEATURES, value);
    if (feature) return { parent: feature };

    const dir = getOwn(DIRECTIONS, value);
    if (dir) return { prefix: dir };

    return undefined;
  };
}

/** Default media resolver, using canonical data-css-appearance on html. */
export const mediaConditionResolver: ConditionResolver = createMediaConditionResolver();
