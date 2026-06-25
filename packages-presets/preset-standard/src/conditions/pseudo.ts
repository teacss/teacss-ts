/**
 * Pseudo-class vocabulary for the `@` condition axis (feature #05).
 *
 * A `ConditionResolver` (see `@teacss/core` #02): it translates a *named* condition
 * (`hover`, `checked`, `first`, `nth-[2n+1]`, …) into the structured `ResolvedCondition`
 * the core assembler consumes. Pseudo-*elements* (`@::after`) arrive as a separate
 * `ConditionKind` ("pseudo-element") already resolved by core, so this file only owns
 * the *named* (letter-first) pseudo-class vocabulary.
 *
 * Variant names follow v00 §条件词汇. Negation (`@!x`) is
 * applied generically by `withNot` (#07), so this resolver ignores `cond.negate`.
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";

/** Named pseudo-classes → their CSS selector suffix. */
export const PSEUDO_CLASSES: Record<string, string> = {
  // interactions
  hover: ":hover",
  focus: ":focus",
  "focus-visible": ":focus-visible",
  "focus-within": ":focus-within",
  active: ":active",
  visited: ":visited",
  target: ":target",

  // forms
  checked: ":checked",
  disabled: ":disabled",
  enabled: ":enabled",
  required: ":required",
  optional: ":optional",
  valid: ":valid",
  invalid: ":invalid",
  "user-valid": ":user-valid",
  "user-invalid": ":user-invalid",
  "in-range": ":in-range",
  "out-of-range": ":out-of-range",
  "read-only": ":read-only",
  "read-write": ":read-write",
  default: ":default",
  indeterminate: ":indeterminate",
  "placeholder-shown": ":placeholder-shown",
  autofill: ":autofill",

  // content / structural
  empty: ":empty",
  root: ":root",
  first: ":first-child",
  last: ":last-child",
  only: ":only-child",
  odd: ":nth-child(odd)",
  even: ":nth-child(even)",
  "first-of-type": ":first-of-type",
  "last-of-type": ":last-of-type",
  "only-of-type": ":only-of-type",
};

/** Named state aliases that compile to an attribute selector rather than a pseudo-class. */
export const STATE_ATTRS: Record<string, string> = {
  open: "[open]",
  inert: "[inert]",
};

/** Functional pseudo-classes that take an `An+B`-style argument via `name-[…]`. */
export const PSEUDO_FUNCTIONS: Record<string, string> = {
  nth: ":nth-child",
  "nth-last": ":nth-last-child",
  "nth-of-type": ":nth-of-type",
  "nth-last-of-type": ":nth-last-of-type",
};

/** Strip a trailing `-[arg]` (e.g. `nth-[2n+1]` → name `nth`, arg `2n+1`). */
function splitArbitraryArg(value: string): { name: string; arg?: string } {
  const m = value.match(/^(.*)-\[([^\]]*)\]$/);
  if (m) return { name: m[1], arg: m[2] };
  return { name: value };
}

/**
 * Resolve a named pseudo-class / state / functional-pseudo condition.
 * Returns `undefined` for anything not in this vocabulary (so other resolvers run).
 * Negation is handled upstream by `withNot` (#07); this ignores `cond.negate`.
 */
export const pseudoConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;

  const staticSuffix = PSEUDO_CLASSES[cond.value];
  if (staticSuffix) return { suffix: staticSuffix };

  const stateAttr = STATE_ATTRS[cond.value];
  if (stateAttr) return { suffix: stateAttr };

  const { name, arg } = splitArbitraryArg(cond.value);
  const fn = PSEUDO_FUNCTIONS[name];
  if (fn && arg != null) return { suffix: `${fn}(${arg})` };

  return undefined;
};
