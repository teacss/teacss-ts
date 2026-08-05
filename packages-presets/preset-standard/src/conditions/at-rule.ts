/**
 * Arbitrary at-rule conditions for the `@` condition axis.
 *
 * `@media(...)` / `@supports(...)` take the parenthesized query with the same
 * underscore decoding as bracket values (`_`→space at paren depth 0, `\_`→`_`),
 * so the condition reads like CSS and produces an at-rule `parent` wrapper:
 *   media(min-width:600px)                          -> @media (min-width:600px)
 *   media((min-width:600px)_and_(max-width:800px))  -> @media ((min-width:600px) and (max-width:800px))
 *   supports(display:grid)                          -> @supports (display:grid)
 *
 * Parenthesized queries are literal regions, so an inner `:` is never
 * re-parsed as TeaCSS syntax.
 */

import { type ConditionResolver, expandUnderscores, type ParsedCondition, type ResolvedCondition } from "@teacss/core";
import { findClosingParenthesis } from "@teacss/rule-helpers/css-syntax";

/** At-rule names that take a raw parenthesized query. */
const AT_RULES = new Set(["media", "supports", "container"]);

export const atRuleConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;

  // name(...query...)
  const m = cond.value.match(/^([a-z-]+)\((.*)\)$/);
  if (!m) return undefined;
  const [, name, rawQuery] = m;
  if (!AT_RULES.has(name)) return undefined;
  const query = expandUnderscores(rawQuery);
  if (!query.trim()) return undefined;
  const wrappedQuery = `(${query})`;
  if (findClosingParenthesis(wrappedQuery, 0) !== wrappedQuery.length - 1) return undefined;

  return { parent: `@${name} (${query})` };
};
