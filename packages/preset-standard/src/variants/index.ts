import type { Variant } from "@teacss/core";
import type { PresetStandardOptions, Theme } from "../types";
import { variantNegative } from "./negative";
import { variantPartClasses, variantPseudoClassesAndElements, variantPseudoClassFunctions, variantTaggedPseudoClasses } from "./pseudo";

export function variants(options: PresetStandardOptions): Variant<Theme>[] {
  return [
    //
    variantNegative,
    ...variantPseudoClassesAndElements(),
    variantPseudoClassFunctions(),
    ...variantTaggedPseudoClasses(options),
    variantPartClasses,
  ].flat();
}
