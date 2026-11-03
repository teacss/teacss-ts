import type { Variant } from "@teacss/core";
import { type ConditionResolverOptions, DEFAULT_CONTAINERS } from "../conditions";
import type { PresetStandardOptions, Theme } from "../types";
import { variantAtCondition } from "./at-condition";
import { importantVariant } from "./important";

export function conditionOptions(options: PresetStandardOptions): ConditionResolverOptions {
  // Pass optional aliases into the canonical data-css-appearance root conditions.
  // User `containers` merge over the default `@container-*` scale.
  return {
    modeSelectors: options.modeSelectors,
    containers: { ...DEFAULT_CONTAINERS, ...options.containers },
  };
}

export function variants(options: PresetStandardOptions): Variant<Theme>[] {
  // There is no property-side negative variant (`-m:4`); negative values are
  // written inside the utility value (`m:-4`).
  return [
    // The `!important` suffix runs first (order -10) to strip the `!` and append
    // ` !important`, keeping any @cond for the at-condition variant below.
    importantVariant,
    // The `@` condition axis runs first to strip + resolve @cond into selector parts.
    variantAtCondition(conditionOptions(options)),
  ];
}
