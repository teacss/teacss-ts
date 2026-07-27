/**
 * Negation prefix `@!x` for the `@` condition axis.
 *
 * Negation is the `!` prefix after `@`, positionally distinct from the value
 * suffix `!` that emits `!important`. The core parser already strips the
 * leading `!` into `cond.negate`; this module turns that flag into `:not(…)` around
 * suffix contributions or `not` in query-bearing at-rule parents without each
 * vocabulary resolver implementing negation itself.
 *
 * Negation applies to *suffix* conditions (pseudo-classes, self classes, state
 * attributes → `:not(…)`) and to query-bearing *at-rule parents* (media /
 * supports / container → `@media not (…)` etc.). Conditions that cannot be
 * negated stay unresolved instead of silently becoming their positive form.
 */

import type { ConditionResolver } from "@teacss/core";

/**
 * Negate an at-rule parent: `@media (q)` → `@media not (q)`, likewise `@supports`
 * and `@container [name] (q)`. The `not` is inserted before the first `(` (after
 * any container name); a compound query (top-level `and`/`or`) is wrapped once more
 * so `not` binds the whole condition. At-rules without a query (`@starting-style`)
 * can't be negated and leave the condition unresolved.
 */
function negateAtRule(parent: string): string | undefined {
  const open = parent.indexOf("(");
  if (open === -1) return undefined;
  const head = parent.slice(0, open); // "@media " / "@container sidebar "
  const query = parent.slice(open); // "(forced-colors: active)" / "(a) and (b)"
  const wrapped = /\s(?:and|or)\s/.test(query) ? `(${query})` : query;
  return `${head}not ${wrapped}`;
}

/**
 * Wrap a resolver so that when `cond.negate` is set, the resolver runs as if it
 * weren't, and the result is negated: a `suffix` becomes `:not(...)`, an at-rule
 * `parent` becomes `@media not (...)`.
 *
 * @example withNot(pseudoConditionResolver) // @!disabled -> :not(:disabled)
 * @example withNot(mediaConditionResolver)  // @!forced-colors -> @media not (forced-colors: active)
 */
export function withNot(resolver: ConditionResolver): ConditionResolver {
  return (cond, ctx) => {
    if (!cond.negate) return resolver(cond, ctx);

    const positive = resolver({ ...cond, negate: false }, ctx);
    if (!positive) return undefined;
    if (positive.prefix != null || positive.combinator != null || positive.pseudoElement != null) return undefined;
    // A plain suffix negates with :not(); an at-rule parent negates with `not`.
    if (positive.suffix != null) return { ...positive, suffix: `:not(${positive.suffix})` };
    if (positive.parent != null) {
      const parent = negateAtRule(positive.parent);
      return parent ? { ...positive, parent } : undefined;
    }
    return undefined;
  };
}
