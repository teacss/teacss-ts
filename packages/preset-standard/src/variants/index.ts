import type { Variant } from "@teacss/core";
import type { PresetStandardOptions, Theme } from "../types";
import { variantPartClasses, variantPseudoClassesAndElements, variantPseudoClassFunctions, variantTaggedPseudoClasses } from "./pseudo";

export function variants(options: PresetStandardOptions): Variant<Theme>[] {
  // Note: there is no property-side negative variant (`-m:4`). Negatives are
  // written in the value (`m:-4`), per proposal-v0 §值 4.
  return [
    //
    ...variantPseudoClassesAndElements(),
    variantPseudoClassFunctions(),
    ...variantTaggedPseudoClasses(options),
    variantPartClasses,
  ].flat();
}
