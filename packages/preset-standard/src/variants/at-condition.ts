import type { VariantObject } from "@teacss/core";
import { parseClassToken, parseConditions, resolveConditions } from "@teacss/core";
import { type ConditionResolverOptions, conditionResolvers } from "../conditions";
import type { Theme } from "../types";

/**
 * Bridge the `@` condition axis (#02–#11) into the live generator (integration
 * for #18 / recipes).
 *
 * The core `@` primitives (`parseClassToken` / `resolveConditions`) are pure and
 * were not wired to `matchVariants`. This variant connects them: when a token
 * carries trailing `@cond` segments, it
 * - parses + resolves them with the preset vocabulary (`conditionResolvers`),
 * - strips the `@cond` from the `matcher` so the remaining declaration matches a
 *   rule, and
 * - in `handle`, applies the resolved contributions to the output selector:
 *   prefix (ancestor), suffix (`:hover`, `[data-*]`, `.cls`), combinator (`> li`),
 *   pseudo-element (`::after`), and parent at-rule (`@media …` / `@container …`).
 *
 * The class name itself stays the full escaped token (e.g. `.bg\:red\@hover`); the
 * resolved selector parts are appended around it. Conditions the vocabulary does
 * not recognize leave the token unclaimed (returns `undefined`), preserving prior
 * behavior for unknown tokens.
 */
export function variantAtCondition(options: ConditionResolverOptions = {}): VariantObject<Theme> {
  const resolvers = conditionResolvers(options);

  return {
    name: "at-condition",
    match(matcher) {
      // Fast path: no depth-0 `@` → not our concern.
      const parsed = parseClassToken(matcher);
      if (parsed.conditions.length === 0) return;

      const conditions = parseConditions(parsed.conditions);
      const { resolved, unresolved } = resolveConditions(conditions, resolvers);
      // If any condition is unrecognized, don't claim the token.
      if (unresolved.length > 0 || resolved.length === 0) return;

      // The declaration to hand to rule matching: body + optional important `!`.
      const declaration = `${parsed.body}${parsed.important ? "!" : ""}`;

      const prefix = resolved
        .map((r) => r.prefix)
        .filter(Boolean)
        .join("");
      const suffix = resolved
        .map((r) => r.suffix)
        .filter(Boolean)
        .join("");
      const combinator = resolved
        .map((r) => r.combinator)
        .filter(Boolean)
        .join("");
      const pseudoElement = resolved
        .map((r) => r.pseudoElement)
        .filter(Boolean)
        .join("");
      const parent = resolved.map((r) => r.parent).filter(Boolean)[0];

      return {
        matcher: declaration,
        handle: (input, next) =>
          next({
            ...input,
            prefix: `${prefix}${input.prefix}`,
            selector: `${input.selector}${suffix}${combinator}`,
            pseudo: `${pseudoElement}${input.pseudo}`,
            parent: parent ?? input.parent,
          }),
      };
    },
    multiPass: false,
  };
}
