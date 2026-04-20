import type { Postprocessor } from "@teacss/core";
import type { PresetStandardOptions } from "../types";
import { postprocessImportant } from "./important";

export function postprocessors(options: PresetStandardOptions): Postprocessor[] {
  const processors: Postprocessor[] = [...postprocessImportant(options)];
  return processors;
}
