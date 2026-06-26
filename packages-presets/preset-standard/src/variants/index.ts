import type { Variant } from "@teacss/core";
import type { ConditionResolverOptions } from "../conditions";
import type { PresetStandardOptions, Theme } from "../types";
import { variantAtCondition } from "./at-condition";
import { importantVariant } from "./important";
import { variantPartClasses, variantPseudoClassesAndElements, variantPseudoClassFunctions, variantTaggedPseudoClasses } from "./pseudo";

export function variants(options: PresetStandardOptions): Variant<Theme>[] {
  // `@dark` / `@light` are always class-triggered; pass through any custom mode selectors.
  const conditionOptions: ConditionResolverOptions = {
    modeSelectors: options.modeSelectors,
  };

  // Note: there is no property-side negative variant (`-m:4`). Negatives are
  // written in the value (`m:-4`), per v00 §值 4.
  return [
    // The `!important` suffix runs first (order -10) to strip the `!` and append
    // ` !important`, keeping any @cond for the at-condition variant below.
    importantVariant,
    // The `@` condition axis runs first to strip + resolve @cond into selector parts.
    variantAtCondition(conditionOptions),
    ...variantPseudoClassesAndElements(),
    variantPseudoClassFunctions(),
    ...variantTaggedPseudoClasses(),
    variantPartClasses,
  ].flat();
}
