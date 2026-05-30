/**
 * NOT prefix `@!x` for the `@` condition axis (feature #07).
 *
 * Per proposal-v0, negation is the `!` prefix after `@` (positionally distinct from
 * the value-suffix `!` = `!important`). The core parser (#02) already strips the
 * leading `!` into `cond.negate`; this module turns that flag into `:not(…)` around
 * whatever a vocabulary resolver produced — so every named/self condition is
 * negatable without each resolver knowing about negation.
 *
 * Only *suffix*-based conditions are negatable (pseudo-classes, self classes, state
 * attributes). Negating a combinator / at-rule / pseudo-element is undefined, so
 * those pass through unwrapped.
 */

import type { ConditionResolver } from "@teacss/core";

/**
 * Wrap a resolver so that when `cond.negate` is set, the resolver runs as if it
 * weren't, and the resulting `suffix` is wrapped in `:not(...)`.
 *
 * @example withNot(pseudoConditionResolver) // @!disabled -> :not(:disabled)
 */
export function withNot(resolver: ConditionResolver): ConditionResolver {
  return (cond, ctx) => {
    if (!cond.negate) return resolver(cond, ctx);

    const positive = resolver({ ...cond, negate: false }, ctx);
    if (!positive) return undefined;
    // Only a plain suffix can be meaningfully negated with :not().
    if (positive.suffix == null) return positive;

    return { ...positive, suffix: `:not(${positive.suffix})` };
  };
}

/** Wrap each resolver in a list with {@link withNot}. */
export function withNotAll(resolvers: ConditionResolver[]): ConditionResolver[] {
  return resolvers.map(withNot);
}
