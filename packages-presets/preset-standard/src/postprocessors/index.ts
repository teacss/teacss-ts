import type { Postprocessor } from "@teacss/core";
import type { PresetStandardOptions } from "../types";
import { postprocessImportant } from "./important";
import { postprocessModeConditions } from "./mode-conditions";
import { postprocessVariablePrefix } from "./variable-prefix";

export function postprocessors(options: PresetStandardOptions): Postprocessor[] {
  const processors: Postprocessor[] = [postprocessModeConditions(options), ...postprocessVariablePrefix(options), ...postprocessImportant(options)];
  return processors;
}
