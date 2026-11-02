/**
 * Media-feature and direction conditions for the `@` condition axis.
 *
 * Media features wrap the rule in an at-rule (`parent`); direction is a guard on
 * the styled element (`combinator`):
 *   dark / light       -> root data-css-appearance selectors [OS preference: @os-dark / @os-light]
 *   motion-reduce      -> @media (prefers-reduced-motion: reduce)
 *   contrast-more      -> @media (prefers-contrast: more)
 *   forced-colors      -> @media (forced-colors: active)
 *   portrait           -> @media (orientation: portrait)
 *   print              -> @media print
 *   starting           -> @starting-style
 *   rtl / ltr          -> :is([dir="rtl"],[dir="rtl"] *) / :is([dir="ltr"],[dir="ltr"] *)
 */

import { type ConditionResolver, type ParsedCondition, type ResolvedCondition } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import { modeConditionSuffix, surfaceConditionSuffix } from "../context";
import type { ModeSelectors } from "../types";
import { DIRECTIONS, MEDIA_FEATURES, ROOT_CONDITION_AXES } from "./vocabulary";

export { DIRECTIONS, MEDIA_FEATURES, ROOT_CONDITION_AXES } from "./vocabulary";

export interface MediaConditionOptions {
  /**
   * Optional html aliases for `@dark` / `@light` and their color mappings.
   * Canonical `data-css-appearance` markers always take precedence. OS preference uses
   * `@os-dark` / `@os-light`.
   */
  modeSelectors?: ModeSelectors;
}

/** Create the media-feature and direction resolver, with root appearance selection. */
export function createMediaConditionResolver(options: MediaConditionOptions = {}): ConditionResolver {
  return (cond: ParsedCondition, context): ResolvedCondition | undefined => {
    if (cond.kind !== "named") return undefined;
    const value = cond.value;

    if (value === "dark" || value === "light" || value === "surface-hairline" || value === "surface-layered") {
      const axis = ROOT_CONDITION_AXES[value];
      const axisConditions = context.conditions.filter((condition) => condition.kind === "named" && getOwn(ROOT_CONDITION_AXES, condition.value) === axis);
      // Core probes a cloned positive condition to reserve unsupported negations.
      if (axisConditions.includes(cond) && axisConditions[0] !== cond) return {};
      if (axisConditions.some((condition) => condition.value !== value)) return { combinator: ":not(*)" };
      // The final-target slot follows arbitrary selector wrappers and precedes
      // pseudo-elements. A subject suffix could be swallowed by :where() or :not().
      return { combinator: value === "dark" || value === "light" ? modeConditionSuffix(value, options.modeSelectors) : surfaceConditionSuffix(value) };
    }

    const feature = getOwn(MEDIA_FEATURES, value);
    if (feature) return { parent: feature };

    const dir = getOwn(DIRECTIONS, value);
    if (dir) return { combinator: dir };

    return undefined;
  };
}
