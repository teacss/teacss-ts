/**
 * Pseudo-class vocabulary for the `@` condition axis.
 *
 * A `ConditionResolver` translates a *named* condition
 * (`hover`, `checked`, `first`, `nth-[2n+1]`, …) into the structured `ResolvedCondition`
 * the core assembler consumes. Pseudo-*elements* (`@::after`) arrive as a separate
 * `ConditionKind` ("pseudo-element") already resolved by core, so this file only owns
 * the *named* (letter-first) pseudo-class vocabulary.
 *
 * Negation (`@!x`) is applied generically by `withNot`, so this resolver
 * ignores `cond.negate`.
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import { decodeConditionBracket } from "./bracket-value";
import { isValidNthArgument, isWithinSelectorNestingBudget } from "./selector-syntax";
import { PSEUDO_CLASSES, PSEUDO_FUNCTIONS, STATE_ATTRS } from "./vocabulary";

export { PSEUDO_CLASSES, PSEUDO_FUNCTIONS, STATE_ATTRS } from "./vocabulary";

/**
 * Resolve a named pseudo-class / state / functional-pseudo condition.
 * Returns `undefined` for anything not in this vocabulary (so other resolvers run).
 * Negation is handled upstream by `withNot`; this resolver ignores `cond.negate`.
 */
export const pseudoConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;

  const staticSuffix = getOwn(PSEUDO_CLASSES, cond.value);
  if (staticSuffix) return { suffix: staticSuffix };

  const stateAttr = getOwn(STATE_ATTRS, cond.value);
  if (stateAttr) return { suffix: stateAttr };

  for (const name of Object.keys(PSEUDO_FUNCTIONS)) {
    if (!cond.value.startsWith(`${name}-[`)) continue;
    const fn = getOwn(PSEUDO_FUNCTIONS, name);
    const rawArgument = cond.value.slice(name.length + 1);
    if (!isWithinSelectorNestingBudget(rawArgument)) return undefined;
    const arg = decodeConditionBracket(rawArgument);
    if (fn != null && arg != null && isValidNthArgument(name, arg)) return { suffix: `${fn}(${arg})` };
  }

  return undefined;
};
