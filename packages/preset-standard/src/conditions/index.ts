/**
 * Condition-axis vocabulary for preset-standard.
 *
 * These `ConditionResolver`s extend the core `@` condition axis (#02) with the
 * standard preset vocabulary: pseudo-classes (#05), NOT (#07), relations /
 * attributes / direction / media features (#06), breakpoints (#08), arbitrary
 * selectors (#09), arbitrary at-rules (#10), and container queries (#11).
 *
 * `conditionResolvers(options)` returns the ordered list to pass to the core
 * `resolveConditions(parsed, resolvers)`; first match wins.
 */

import type { ConditionResolver } from "@teacss/core";
import { arbitraryConditionResolver } from "./arbitrary";
import { atRuleConditionResolver } from "./at-rule";
import { attributeConditionResolver } from "./attribute";
import { type BreakpointMap, createBreakpointConditionResolver } from "./breakpoint";
import { type ContainerMap, createContainerConditionResolver } from "./container";
import { createMediaConditionResolver, type MediaConditionOptions } from "./media";
import { withNot } from "./not";
import { pseudoConditionResolver } from "./pseudo";
import { relationalConditionResolver } from "./relational";

export * from "./arbitrary";
export * from "./at-rule";
export * from "./attribute";
export * from "./breakpoint";
export * from "./container";
export * from "./media";
export * from "./not";
export * from "./pseudo";
export * from "./relational";

export interface ConditionResolverOptions extends MediaConditionOptions {
  /** Viewport breakpoints for `@sm`…`@2xl` / `@max-*` (defaults to the standard scale). */
  breakpoints?: BreakpointMap;
  /** Container sizes for `@container-*` (defaults to the standard scale). */
  containers?: ContainerMap;
}

/**
 * Ordered resolver list for the preset's `@` condition vocabulary.
 *
 * The vocabularies are disjoint (distinct prefixes / kinds), so order is for
 * clarity, not disambiguation; each resolver returns `undefined` when it does not
 * own a condition. Every resolver is wrapped with {@link withNot} so `@!x` negates
 * suffix-producing conditions.
 */
export function conditionResolvers(options: ConditionResolverOptions = {}): ConditionResolver[] {
  return [pseudoConditionResolver, relationalConditionResolver, attributeConditionResolver, createMediaConditionResolver(options), atRuleConditionResolver, createContainerConditionResolver(options.containers), createBreakpointConditionResolver(options.breakpoints), arbitraryConditionResolver].map(withNot);
}
