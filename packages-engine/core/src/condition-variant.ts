/**
 * The `@` condition axis variant — the generic bridge from the pure condition
 * primitives into the live generator.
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

import { BoundedMap, MAX_RUNTIME_CACHE_ENTRIES, setBoundedMapValue } from "./bounded-cache";
import type { ConditionResolver } from "./condition";
import { parseConditions, resolveConditions } from "./condition";
import { type ConditionVariantParts, createConditionVariantHandle, getVariantContextConfig, registerConditionVariantHandler } from "./condition-variant-metadata";
import { parseClassToken } from "./token";
import type { VariantHandler, VariantObject } from "./types";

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
  const fallbackTheme = {};
  const descriptorCache = new WeakMap<object, Map<string, ConditionDescriptor | null>>();

  const cacheOf = (theme: object | undefined) => {
    const key = theme ?? fallbackTheme;
    let cache = descriptorCache.get(key);
    if (!cache) {
      cache = new BoundedMap(MAX_RUNTIME_CACHE_ENTRIES, undefined, true);
      descriptorCache.set(key, cache);
    }
    return cache;
  };

  const getDescriptor = (conditionsRaw: string[], theme?: object, cacheOwner?: object): ConditionDescriptor | null => {
    // Length-prefix every segment so embedded separators cannot alias another stack.
    const key = conditionsRaw.map((condition) => `${condition.length}:${condition}`).join("");
    const cache = cacheOf(cacheOwner ?? theme);
    const hit = cache.get(key);
    if (hit !== undefined) {
      setBoundedMapValue(cache, key, hit);
      return hit;
    }

    const conditions = parseConditions(conditionsRaw);
    // Thread the (merged) theme through so theme-driven resolvers (breakpoints) can read it.
    const { resolved, unresolved } = resolveConditions(conditions, resolvers, theme);
    // If any condition is unrecognized, don't claim the token.
    if (unresolved.length > 0 || resolved.length === 0) {
      setBoundedMapValue(cache, key, null);
      return null;
    }

    // Concatenate one role's contributions across all resolved conditions (source order).
    const join = (role: "prefix" | "suffix" | "combinator" | "pseudoElement") =>
      resolved
        .map((r) => r[role])
        .filter(Boolean)
        .join("");
    const parts: ConditionVariantParts = {
      prefix: join("prefix"),
      suffix: join("suffix"),
      combinator: join("combinator"),
      pseudoElement: join("pseudoElement"),
      // All at-rule parents (media / supports / container / starting-style), joined
      // with the generator's ` $$ ` separator so multiple wrap as nested at-rules
      // (`@os-dark@md` → `@media(…dark){@media(…48rem){…}}`), not just the first.
      parent: (resolved.map((r) => r.parent).filter(Boolean) as string[]).join(" $$ ") || undefined,
    };
    const descriptor: ConditionDescriptor = {
      ...parts,
      handle: createConditionVariantHandle(parts),
    };
    setBoundedMapValue(cache, key, descriptor);
    return descriptor;
  };

  return {
    name,
    match(matcher, context) {
      // Fast path: no depth-0 `@` → not our concern.
      if (!matcher.includes("@")) return;
      const parsed = parseClassToken(matcher);
      if (parsed.conditions.length === 0) return;

      const descriptor = getDescriptor(parsed.conditions, context?.theme, getVariantContextConfig(context));
      if (!descriptor) return;

      // The declaration to hand to rule matching: body + optional important `!`.
      const declaration = `${parsed.body}${parsed.important ? "!" : ""}`;

      return registerConditionVariantHandler(
        {
          matcher: declaration,
          handle: descriptor.handle,
        },
        descriptor,
      );
    },
    multiPass: false,
  };
}

interface ConditionDescriptor extends ConditionVariantParts {
  handle: NonNullable<VariantHandler["handle"]>;
}
