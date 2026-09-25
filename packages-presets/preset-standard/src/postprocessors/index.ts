import type { Postprocessor } from "@teacss/core";
import type { PresetStandardOptions } from "../types";
import { postprocessImportant } from "./important";
import { postprocessModeRegions } from "./mode-regions";
import { postprocessVariablePrefix } from "./variable-prefix";

export function postprocessors(options: PresetStandardOptions): Postprocessor[] {
  const processors: Postprocessor[] = [postprocessModeRegions(options), ...postprocessVariablePrefix(options), ...postprocessImportant(options)];
  return processors;
}
