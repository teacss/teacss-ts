import type { VariantObject } from "@teacss/core";
import { createConditionVariant } from "@teacss/core";
import { type ConditionResolverOptions, conditionResolvers } from "../conditions";
import type { Theme } from "../types";

/**
 * The `@` condition axis for preset-standard.
 *
 * The generic bridge that wires resolved conditions into the generator lives in
 * core (`createConditionVariant`). This preset supplies only the **vocabulary** —
 * the ordered `conditionResolvers` (pseudo, relations, attributes, media,
 * breakpoints, containers, arbitrary, NOT) — keeping the "core owns the
 * mechanism, presets own the vocabulary" split intact.
 */
export function variantAtCondition(options: ConditionResolverOptions = {}): VariantObject<Theme> {
  return createConditionVariant<Theme>(conditionResolvers(options));
}
