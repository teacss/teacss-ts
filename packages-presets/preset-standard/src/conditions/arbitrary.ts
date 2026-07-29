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
import { splitTopLevelCommas } from "@teacss/rule-helpers/css-syntax";
import { decodeConditionBracket } from "./bracket-value";
import { isValidSelector, isWithinSelectorNestingBudget } from "./selector-syntax";

/** Find real subject placeholders, ignoring strings, comments, and CSS escapes. */
function findSubjectPlaceholders(value: string): number[] | undefined {
  const placeholders: number[] = [];
  let quote: "'" | '"' | undefined;

  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (quote != null) {
      if (character === "\\") index++;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (character === "\\") {
      index++;
      continue;
    }
    if (character === "/" && value[index + 1] === "*") {
      const end = value.indexOf("*/", index + 2);
      if (end === -1) return undefined;
      index = end + 1;
      continue;
    }
    if (character === "&") placeholders.push(index);
  }

  return quote == null ? placeholders : undefined;
}

export const arbitraryConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "arbitrary") return undefined;
  if (!isWithinSelectorNestingBudget(cond.value)) return undefined;

  const expanded = decodeConditionBracket(cond.value);
  if (expanded == null || splitTopLevelCommas(expanded).length !== 1) return undefined;

  const placeholders = findSubjectPlaceholders(expanded);
  if (placeholders == null || placeholders.length > 1) return undefined;

  // `&` is implicit at the front when not written.
  const template = placeholders.length === 0 ? `&${expanded}` : expanded;
  if (!isValidSelector(template)) return undefined;
  const amp = placeholders[0] ?? 0;
  const prefix = template.slice(0, amp);
  const suffix = template.slice(amp + 1);

  const result: ResolvedCondition = {};
  if (prefix) result.prefix = prefix;
  if (suffix) result.suffix = suffix;
  return result;
};
