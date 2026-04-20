import type { Variant } from "@teacss/core";
import type { PresetStandardOptions, Theme } from "../types";
import { variantNegative } from "./negative";

export function variants(_options: PresetStandardOptions): Variant<Theme>[] {
  return [
    //
    variantNegative,
  ].flat();
}
