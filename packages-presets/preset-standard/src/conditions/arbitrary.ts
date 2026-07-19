/**
 * Arbitrary-selector conditions for the `@` condition axis.
 *
 * `@[…]` writes an arbitrary selector fragment relative to the subject. `&` (the
 * classed element) is implicit at the front; it is written explicitly only when it
 * is not at the start (e.g. an ancestor). The bracket interior uses literal-region
 * decoding (`_`→space, `\_`→`_`).
 *
 *   @[>li.active]  -> & >li.active  -> <subject>>li.active
 *   @[.parent_&]   -> .parent &     -> .parent <subject>
 *
 * The template is split on the first `&`: text before it becomes a `prefix`, text
 * after it becomes a `suffix`, so it composes with other conditions via the core
 * condition assembler.
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";
import { expandUnderscores } from "@teacss/core";

export const arbitraryConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "arbitrary") return undefined;

  // The value is the whole `[...]`; take the interior and decode the literal region.
  const inner = cond.value.slice(1, -1);
  if (!inner) return undefined;
  const expanded = expandUnderscores(inner);

  // `&` is implicit at the front when not written.
  const template = expanded.includes("&") ? expanded : `&${expanded}`;

  const amp = template.indexOf("&");
  const prefix = template.slice(0, amp);
  const suffix = template.slice(amp + 1);

  const result: ResolvedCondition = {};
  if (prefix) result.prefix = prefix;
  if (suffix) result.suffix = suffix;
  return result;
};
