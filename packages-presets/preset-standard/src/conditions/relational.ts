/**
 * Relational conditions for the `@` condition axis.
 *
 * Cross-element relations where an ancestor / sibling state drives the styled
 * element: `group-*`, `peer-*`, and the marker-less `in-*`. These produce a
 * `prefix` (an ancestor or sibling selector placed before the subject).
 * Pseudo-state names reuse the shared pseudo-class vocabulary.
 */

import { type ConditionResolver, isValidCssSelector, isWithinSelectorNestingBudget, type ParsedCondition, type ResolvedCondition } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import { findFirstTopLevelDelimiter, splitTopLevelCommas } from "@teacss/rule-helpers/css-syntax";
import { cssContextString, isContextName } from "../context";
import { resolveAttrSuffix } from "./attribute";
import { decodeConditionBracket } from "./bracket-value";
import { PSEUDO_CLASSES } from "./pseudo";

/**
 * Validate a `:has()` body as a relative selector list: each comma-separated
 * item may lead with a combinator, and the rest must be a valid selector
 * without relative combinators or pseudo-elements — the same constraints
 * `isValidCssSelector` applies to a `:not(…)` body.
 */
function isValidHasBody(body: string): boolean {
  const items = splitTopLevelCommas(body);
  return (
    items.length > 0 &&
    items.every((item) => {
      const stripped = item.trimStart();
      const rest = ">+~".includes(stripped[0] ?? "") ? stripped.slice(1) : stripped;
      return isValidCssSelector(`:not(${rest})`);
    })
  );
}

/** Resolve a `<pseudo>` / `has-[…]` / `aria-*` / `data-*` state segment to its CSS selector suffix. */
function resolveStateSegment(state: string): string | undefined {
  // group-has-[…] / peer-has-[…]; an invalid body leaves the condition unresolved
  if (state.startsWith("has-")) {
    const rawSelector = state.slice(4);
    if (!isWithinSelectorNestingBudget(rawSelector)) return undefined;
    const selector = decodeConditionBracket(rawSelector);
    if (selector != null && isValidHasBody(selector)) return `:has(${selector})`;
    return undefined;
  }
  // group-hover / peer-checked (pseudo) → group-aria-checked / peer-data-active (attribute)
  return getOwn(PSEUDO_CLASSES, state) ?? resolveAttrSuffix(state);
}

/**
 * Relations resolver. Matches:
 *   group-<state>          -> `[data-css-group]<state> ` (descendant)
 *   group-<state>/<name>   -> `[data-css-group~="<name>"]<state> ` (named group)
 *   peer-<state>           -> `[data-css-peer]<state> ~ ` (subsequent sibling)
 *   peer-<state>/<name>    -> `[data-css-peer~="<name>"]<state> ~ `
 *   in-<state>             -> `<state> ` (any ancestor, marker-less)
 */
export const relationalConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;
  const value = cond.value;

  for (const [tag, combinator] of [
    ["group", " "],
    ["peer", " ~ "],
  ] as const) {
    if (value.startsWith(`${tag}-`)) {
      let rest = value.slice(tag.length + 1);
      // optional /name for a named group/peer
      let name = "";
      const slash = findFirstTopLevelDelimiter(rest, "/");
      if (slash !== -1) {
        name = rest.slice(slash + 1);
        rest = rest.slice(0, slash);
        if (!name || /[\t\n\f\r ]/.test(name) || !isContextName(name)) return undefined;
      }
      const state = resolveStateSegment(rest);
      if (state == null) return undefined;
      const marker = name ? `[data-css-${tag}~=${cssContextString(name)}]` : `[data-css-${tag}]`;
      return { prefix: `${marker}${state}${combinator}` };
    }
  }

  // Marker-less ancestor state: in-focus -> `:focus `. It is written bare so the rule has the
  // specificity of `.x:hover` and sorts after the unconditional utility it overrides.
  if (value.startsWith("in-")) {
    const state = resolveStateSegment(value.slice(3));
    if (state == null) return undefined;
    return { prefix: `${state} ` };
  }

  return undefined;
};
