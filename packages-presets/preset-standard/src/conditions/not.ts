/**
 * NOT prefix `@!x` for the `@` condition axis (feature #07).
 *
 * Per v00, negation is the `!` prefix after `@` (positionally distinct from
 * the value-suffix `!` = `!important`). The core parser (#02) already strips the
 * leading `!` into `cond.negate`; this module turns that flag into `:not(…)` around
 * whatever a vocabulary resolver produced — so every named/self condition is
 * negatable without each resolver knowing about negation.
 *
 * Negation applies to *suffix* conditions (pseudo-classes, self classes, state
 * attributes → `:not(…)`) and to *at-rule parents* (media / supports / container →
 * `@media not (…)` etc.). Combinators, pseudo-elements, and ancestor `prefix`
 * conditions (group/peer, direction) pass through unwrapped.
 */

import type { ConditionResolver } from "@teacss/core";

/**
 * Negate an at-rule parent: `@media (q)` → `@media not (q)`, likewise `@supports`
 * and `@container [name] (q)`. The `not` is inserted before the first `(` (after
 * any container name); a compound query (top-level `and`/`or`) is wrapped once more
 * so `not` binds the whole condition. At-rules without a query (`@starting-style`)
 * can't be negated and are returned unchanged.
 */
function negateAtRule(parent: string): string {
  const open = parent.indexOf("(");
  if (open === -1) return parent;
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
    // A plain suffix negates with :not(); an at-rule parent negates with `not`.
    if (positive.suffix != null) return { ...positive, suffix: `:not(${positive.suffix})` };
    if (positive.parent != null) return { ...positive, parent: negateAtRule(positive.parent) };
    // combinator / pseudo-element / prefix — nothing to negate.
    return positive;
  };
}

/** Wrap each resolver in a list with {@link withNot}. */
export function withNotAll(resolvers: ConditionResolver[]): ConditionResolver[] {
  return resolvers.map(withNot);
}
