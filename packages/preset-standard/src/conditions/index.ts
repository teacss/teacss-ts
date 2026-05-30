/**
 * Condition-axis vocabulary for preset-standard.
 *
 * These `ConditionResolver`s extend the core `@` condition axis (#02) with the
 * standard preset vocabulary (pseudo-classes, NOT, and — added by later features —
 * relations, attributes, breakpoints, containers, arbitrary selectors, at-rules).
 *
 * `conditionResolvers()` returns the ordered list to pass to the core
 * `resolveConditions(parsed, resolvers)`; first match wins.
 */

import type { ConditionResolver } from "@teacss/core";
import { withNot } from "./not";
import { pseudoConditionResolver } from "./pseudo";

export * from "./not";
export * from "./pseudo";

/** Ordered resolver list for the preset's `@` condition vocabulary. */
export function conditionResolvers(): ConditionResolver[] {
  // Each named resolver is wrapped with withNot so `@!x` negates it.
  return [withNot(pseudoConditionResolver)];
}
