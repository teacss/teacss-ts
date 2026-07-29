/**
 * Relational conditions for the `@` condition axis.
 *
 * Cross-element relations where an ancestor / sibling state drives the styled
 * element: `group-*`, `peer-*`, and the marker-less `in-*`. These produce a
 * `prefix` (an ancestor or sibling selector placed before the subject).
 * Pseudo-state names reuse the shared pseudo-class vocabulary.
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";
import { escapeSelector } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import { findFirstTopLevelDelimiter } from "@teacss/rule-helpers/css-syntax";
import { resolveAttrSuffix } from "./attribute";
import { decodeConditionBracket } from "./bracket-value";
import { PSEUDO_CLASSES } from "./pseudo";
import { isWithinSelectorNestingBudget } from "./selector-syntax";

/** Resolve a `<pseudo>` / `has-[…]` / `aria-*` / `data-*` state segment to its CSS selector suffix. */
function resolveStateSegment(state: string): string | undefined {
  // group-has-[…] / peer-has-[…]
  if (state.startsWith("has-")) {
    const rawSelector = state.slice(4);
    if (!isWithinSelectorNestingBudget(rawSelector)) return undefined;
    const selector = decodeConditionBracket(rawSelector);
    if (selector != null) return `:has(${selector})`;
  }
  // group-hover / peer-checked (pseudo) → group-aria-checked / peer-data-active (attribute)
  return getOwn(PSEUDO_CLASSES, state) ?? resolveAttrSuffix(state);
}

/**
 * Relations resolver. Matches:
 *   group-<state>          -> `.group<state> ` (descendant)
 *   group-<state>/<name>   -> `.group\/<name><state> ` (named group)
 *   peer-<state>           -> `.peer<state> ~ ` (subsequent sibling)
 *   peer-<state>/<name>    -> `.peer\/<name><state> ~ `
 *   in-<state>             -> `:where(<state>) ` (any ancestor, marker-less)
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
        if (!name) return undefined;
      }
      const state = resolveStateSegment(rest);
      if (state == null) return undefined;
      const marker = `.${tag}${name ? escapeSelector(`/${name}`) : ""}`;
      return { prefix: `${marker}${state}${combinator}` };
    }
  }

  // marker-less ancestor state: in-focus -> :where(:focus)
  if (value.startsWith("in-")) {
    const state = resolveStateSegment(value.slice(3));
    if (state == null) return undefined;
    return { prefix: `:where(${state}) ` };
  }

  return undefined;
};
