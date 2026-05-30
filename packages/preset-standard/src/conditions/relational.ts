/**
 * Relational conditions for the `@` condition axis (feature #06, relations).
 *
 * Cross-element relations where an ancestor / sibling state drives the styled
 * element: `group-*`, `peer-*`, and the marker-less `in-*`. These produce a
 * `prefix` (ancestor/sibling selector placed before the subject), per proposal-v0
 * §条件词汇. Pseudo-state names reuse the #05 pseudo vocabulary.
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";
import { escapeSelector } from "@teacss/core";
import { PSEUDO_CLASSES } from "./pseudo";

/** Resolve a `<pseudo>` or `has-[…]` state segment to its CSS selector suffix. */
function resolveStateSegment(state: string): string | undefined {
  // group-has-[…] / peer-has-[…]
  const has = state.match(/^has-\[([^\]]*)\]$/);
  if (has) return `:has(${has[1]})`;
  const suffix = PSEUDO_CLASSES[state];
  return suffix;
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
      const slash = rest.indexOf("/");
      if (slash !== -1) {
        name = rest.slice(slash + 1);
        rest = rest.slice(0, slash);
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
