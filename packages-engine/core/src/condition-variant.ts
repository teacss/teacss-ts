/**
 * The `@` condition axis variant — the generic bridge from the pure condition
 * primitives (#02) into the live generator.
 *
 * The primitives in `./condition` are pure: they classify and resolve `@cond`
 * segments into {@link ResolvedCondition} parts, but do not touch the generator.
 * This module owns the *mechanism* of wiring those parts onto an emitted rule —
 * stripping the `@cond` from the matcher, then in `handle` applying each resolved
 * part to the output selector (prefix / suffix / combinator / pseudo-element /
 * parent at-rule).
 *
 * It carries **no vocabulary of its own**: which names mean what (`hover`, `md`,
 * `group-hover`, `media(...)`, `[…]`) is supplied entirely by the `resolvers` a
 * preset passes in. Hand it a resolver list and it is a ready-to-use variant —
 * core owns the `@` mechanism, presets own the `@` vocabulary.
 */

import type { ConditionResolver } from "./condition";
import { parseConditions, resolveConditions } from "./condition";
import { parseClassToken } from "./token";
import type { VariantObject } from "./types";

export interface ConditionVariantOptions {
  /**
   * Variant name (for debugging / `details`).
   * @default "at-condition"
   */
  name?: string;
}

/**
 * Build the `@` condition-axis variant from a vocabulary of {@link ConditionResolver}s.
 *
 * When a token carries trailing `@cond` segments, the variant:
 * - parses + resolves them with the supplied `resolvers`,
 * - strips the `@cond` from the `matcher` so the remaining declaration (plus an
 *   optional `!`) still matches a rule, and
 * - in `handle`, appends the resolved selector parts around the styled element.
 *
 * If any condition is unrecognized by the resolvers, the token is left unclaimed
 * (`undefined`), preserving the generator's behavior for unknown tokens.
 */
export function createConditionVariant<Theme extends object = object>(resolvers: ConditionResolver[], options: ConditionVariantOptions = {}): VariantObject<Theme> {
  const { name = "at-condition" } = options;

  return {
    name,
    match(matcher, context) {
      // Fast path: no depth-0 `@` → not our concern.
      const parsed = parseClassToken(matcher);
      if (parsed.conditions.length === 0) return;

      const conditions = parseConditions(parsed.conditions);
      // Thread the (merged) theme through so theme-driven resolvers (breakpoints) can read it.
      const { resolved, unresolved } = resolveConditions(conditions, resolvers, context?.theme);
      // If any condition is unrecognized, don't claim the token.
      if (unresolved.length > 0 || resolved.length === 0) return;

      // The declaration to hand to rule matching: body + optional important `!`.
      const declaration = `${parsed.body}${parsed.important ? "!" : ""}`;

      // Concatenate one role's contributions across all resolved conditions (source order).
      const join = (role: "prefix" | "suffix" | "combinator" | "pseudoElement") =>
        resolved
          .map((r) => r[role])
          .filter(Boolean)
          .join("");
      const prefix = join("prefix");
      const suffix = join("suffix");
      const combinator = join("combinator");
      const pseudoElement = join("pseudoElement");
      // All at-rule parents (media / supports / container / starting-style), joined
      // with the generator's ` $$ ` separator so multiple wrap as nested at-rules
      // (`@os-dark@md` → `@media(…dark){@media(…48rem){…}}`), not just the first.
      const parents = resolved.map((r) => r.parent).filter(Boolean) as string[];

      return {
        matcher: declaration,
        handle: (input, next) =>
          next({
            ...input,
            prefix: `${prefix}${input.prefix}`,
            selector: `${input.selector}${suffix}${combinator}`,
            pseudo: `${pseudoElement}${input.pseudo}`,
            parent: [...parents, input.parent].filter(Boolean).join(" $$ ") || input.parent,
          }),
      };
    },
    multiPass: false,
  };
}
