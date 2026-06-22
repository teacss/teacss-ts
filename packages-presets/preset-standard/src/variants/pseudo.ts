import type { VariantObject } from "@teacss/core";
import type { PseudoVariantUtilities } from "../helpers";
import { getBracket } from "@teacss/rule-helpers";
import { createPartClasses, createPseudoClassesAndElements, createPseudoClassFunctions, createTaggedPseudoClasses, h, variantGetBracket } from "../helpers";
import type { PresetStandardOptions, Theme } from "../types";

// Shared utils for every pseudo variant factory (the assembled handler + bracket helpers).
const pseudoUtils: PseudoVariantUtilities<Theme> = { getBracket, h, variantGetBracket };

export function variantPseudoClassesAndElements(): VariantObject<Theme>[] {
  return createPseudoClassesAndElements<Theme>(pseudoUtils);
}

export function variantPseudoClassFunctions(): VariantObject<Theme> {
  return createPseudoClassFunctions<Theme>(pseudoUtils);
}

export function variantTaggedPseudoClasses(options: PresetStandardOptions = {}): VariantObject<Theme>[] {
  return createTaggedPseudoClasses<Theme>(options, pseudoUtils);
}

export const variantPartClasses: VariantObject<Theme> = createPartClasses<Theme>();
