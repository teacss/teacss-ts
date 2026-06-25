/**
 * Arbitrary at-rule conditions for the `@` condition axis (feature #10).
 *
 * `@media(...)` / `@supports(...)` pass the parenthesized query through verbatim,
 * so it reads like CSS (v00 §结构规则 3). Produces an at-rule `parent`:
 *   media(min-width:600px) -> @media (min-width:600px)
 *   supports(display:grid) -> @supports (display:grid)
 *
 * The query is taken literally (it is a `()` literal region per #01/#03), so an
 * inner `:` is never re-parsed.
 *
 * Plus a small set of bare `@supports` feature shortcuts (e.g. `@grid` ->
 * `@supports (display: grid)`); compose anything else with the functional form.
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";

/** At-rule names that take a raw parenthesized query. */
const AT_RULES = new Set(["media", "supports", "container"]);

/** Bare `@supports` feature shortcuts → their query. */
export const SUPPORTS_FEATURES: Record<string, string> = {
  grid: "(display: grid)",
};

export const atRuleConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;

  // bare supports feature: @grid -> @supports (display: grid)
  const supports = SUPPORTS_FEATURES[cond.value];
  if (supports) return { parent: `@supports ${supports}` };

  // name(...query...)
  const m = cond.value.match(/^([a-z-]+)\((.*)\)$/);
  if (!m) return undefined;
  const [, name, query] = m;
  if (!AT_RULES.has(name)) return undefined;

  return { parent: `@${name} (${query})` };
};
