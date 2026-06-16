import type { VariantObject } from "@teacss/core";
import type { PseudoVariantUtilities } from "../helpers";
import { getBracket } from "@teacss/rule-helpers";
import { createPartClasses, createPseudoClassesAndElements, createPseudoClassFunctions, createTaggedPseudoClasses, h, variantGetBracket } from "../helpers";
import type { PresetStandardOptions, Theme } from "../types";

export function variantPseudoClassesAndElements(): VariantObject<Theme>[] {
  const utils: PseudoVariantUtilities<Theme> = { getBracket, h: h as unknown as PseudoVariantUtilities<Theme>["h"], variantGetBracket };
  return createPseudoClassesAndElements<Theme>(utils);
}

export function variantPseudoClassFunctions(): VariantObject<Theme> {
  const utils: PseudoVariantUtilities<Theme> = { getBracket, h: h as unknown as PseudoVariantUtilities<Theme>["h"], variantGetBracket };
  return createPseudoClassFunctions<Theme>(utils);
}

export function variantTaggedPseudoClasses(options: PresetStandardOptions = {}): VariantObject<Theme>[] {
  const utils: PseudoVariantUtilities<Theme> = { getBracket, h: h as unknown as PseudoVariantUtilities<Theme>["h"], variantGetBracket };
  return createTaggedPseudoClasses<Theme>(options, utils);
}

export const variantPartClasses: VariantObject<Theme> = createPartClasses<Theme>();
