import type { Variant } from "@teacss/core";
import type { ConditionResolverOptions } from "../conditions";
import type { PresetStandardOptions, Theme } from "../types";
import { variantAtCondition } from "./at-condition";
import { importantVariant } from "./important";
import { variantPartClasses, variantPseudoClassesAndElements, variantPseudoClassFunctions, variantTaggedPseudoClasses } from "./pseudo";

export function variants(options: PresetStandardOptions): Variant<Theme>[] {
  // Map the preset's dark option to the condition-resolver shape (drop the
  // object form; only "class" | "media" affect @dark / @light).
  const conditionOptions: ConditionResolverOptions = {
    dark: options.dark === "media" ? "media" : "class",
  };

  // Note: there is no property-side negative variant (`-m:4`). Negatives are
  // written in the value (`m:-4`), per proposal-v0 §值 4.
  return [
    // The `!important` suffix runs first (order -10) to strip the `!` and append
    // ` !important`, keeping any @cond for the at-condition variant below.
    importantVariant,
    // The `@` condition axis runs first to strip + resolve @cond into selector parts.
    variantAtCondition(conditionOptions),
    ...variantPseudoClassesAndElements(),
    variantPseudoClassFunctions(),
    ...variantTaggedPseudoClasses(options),
    variantPartClasses,
  ].flat();
}
