import type { VariantObject } from "@teacss/core";
import { parseClassToken } from "@teacss/core";
import { consumeCssIdentifier, decodeCssIdentifier } from "@teacss/rule-helpers";
import { findLastTopLevelDelimiter } from "@teacss/rule-helpers/css-syntax";
import type { Theme } from "../types";

/** A priority is a top-level bang followed by the `important` identifier. */
function hasImportant(value: string): boolean {
  const bang = findLastTopLevelDelimiter(value, "!");
  if (bang < 0) return false;
  const priority = value.slice(bang + 1);
  const start = /^(?:[\t\n\f\r ]|\/\*[\s\S]*?\*\/)*/.exec(priority)![0].length;
  const end = consumeCssIdentifier(priority, start);
  return end != null && decodeCssIdentifier(priority.slice(start, end)).toLowerCase() === "important" && /^(?:[\t\n\f\r ]|\/\*[\s\S]*?\*\/)*$/.test(priority.slice(end));
}

/**
 * The `!important` value suffix.
 *
 * A depth-0 `!` immediately after the value marks the whole declaration
 * `!important` (`bg-color:red-500!`, `bg-color:red-500!@hover`). The core `parseClassToken`
 * already recognizes this (`ParsedClassToken.important`); this variant bridges it
 * into the live generator:
 * - strips **only** the `!` from the matcher, keeping any `@cond` segments so the
 *   `at-condition` variant still resolves them,
 * - appends ` !important` to every emitted declaration.
 *
 * It must run before `at-condition`, which rewrites the matcher to
 * `parsed.body` (already `!`-free) and would otherwise drop the importance.
 *
 * This is the per-token syntax; the preset's `important` option (force every
 * declaration important) is a separate, orthogonal mechanism.
 */
export const importantVariant: VariantObject<Theme> = {
  name: "important",
  // Run ahead of `at-condition` (default order 0) so the `!` is handled before
  // the declaration is stripped of its conditions.
  order: -10,
  match(matcher: string) {
    if (!matcher.includes("!")) return undefined;
    const parsed = parseClassToken(matcher);
    if (!parsed.important) return undefined;

    // Strip the `!`; re-attach the conditions verbatim for `at-condition`.
    const conditions = parsed.conditions.map((c) => `@${c}`).join("");

    return {
      matcher: `${parsed.body}${conditions}`,
      body: (entries) => {
        for (const entry of entries) {
          if (entry[1] != null && !hasImportant(String(entry[1]))) {
            entry[1] = `${entry[1]} !important`;
          }
        }
        return entries;
      },
    };
  },
};
