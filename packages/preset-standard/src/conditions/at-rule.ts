/**
 * Arbitrary at-rule conditions for the `@` condition axis (feature #10).
 *
 * `@media(...)` / `@supports(...)` pass the parenthesized query through verbatim,
 * so it reads like CSS (proposal-v0 §结构规则 3). Produces an at-rule `parent`:
 *   media(min-width:600px) -> @media (min-width:600px)
 *   supports(display:grid) -> @supports (display:grid)
 *
 * The query is taken literally (it is a `()` literal region per #01/#03), so an
 * inner `:` is never re-parsed.
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";

/** At-rule names that take a raw parenthesized query. */
const AT_RULES = new Set(["media", "supports", "container"]);

export const atRuleConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;

  // name(...query...)
  const m = cond.value.match(/^([a-z-]+)\((.*)\)$/);
  if (!m) return undefined;
  const [, name, query] = m;
  if (!AT_RULES.has(name)) return undefined;

  return { parent: `@${name} (${query})` };
};
