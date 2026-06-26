import type { VariantObject } from "@teacss/core";
import { getBracket } from "@teacss/rule-helpers";
import type { PseudoVariantUtilities } from "../helpers";
import { createPartClasses, createPseudoClassesAndElements, createPseudoClassFunctions, createTaggedPseudoClasses, h, variantGetBracket } from "../helpers";
import type { Theme } from "../types";

// Shared utils for every pseudo variant factory (the assembled handler + bracket helpers).
const pseudoUtils: PseudoVariantUtilities<Theme> = { getBracket, h, variantGetBracket };

export function variantPseudoClassesAndElements(): VariantObject<Theme>[] {
  return createPseudoClassesAndElements<Theme>(pseudoUtils);
}

export function variantPseudoClassFunctions(): VariantObject<Theme> {
  return createPseudoClassFunctions<Theme>(pseudoUtils);
}

export function variantTaggedPseudoClasses(): VariantObject<Theme>[] {
  return createTaggedPseudoClasses<Theme>({}, pseudoUtils);
}

export const variantPartClasses: VariantObject<Theme> = createPartClasses<Theme>();
