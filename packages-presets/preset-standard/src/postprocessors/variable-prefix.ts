import { type Postprocessor, VirtualKey } from "@teacss/core";
import type { PresetStandardOptions } from "../types";
import { rewriteInternalVariableName, rewriteInternalVariableReferences } from "./theme-variable-usage";

/** Rewrite the preset's internal custom-property namespace in utilities and registrations. */
export function postprocessVariablePrefix({ variablePrefix }: PresetStandardOptions): Postprocessor[] {
  if (variablePrefix == null || variablePrefix === "T-") return [];

  return [
    (util) => {
      const propertyPrefix = "@property ";
      if (util.selector.startsWith(propertyPrefix)) util.selector = propertyPrefix + rewriteInternalVariableName(util.selector.slice(propertyPrefix.length), variablePrefix);
      for (const entry of util.entries) {
        const rawBody = entry[0] === VirtualKey;
        if (!rawBody && typeof entry[0] === "string") entry[0] = rewriteInternalVariableName(entry[0], variablePrefix);
        if (typeof entry[1] === "string") entry[1] = rewriteInternalVariableReferences(entry[1], variablePrefix, rawBody);
      }
    },
  ];
}
