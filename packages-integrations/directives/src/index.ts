import type { SourceCodeTransformer } from "@teacss/core";
import { cssIdRE } from "@teacss/core";
import { transformDirectives } from "./transform";
import type { TransformerDirectivesOptions } from "./types";

// Entry-config primitives (parseEntry/resolvePresets/customToTheme/diagnoseCustom)
// moved to @teacss/config. Re-exported here so existing barrel consumers keep working.
export { customToTheme, diagnoseCustom, parseEntry, resolvePresets } from "@teacss/config";
export * from "./generateEntry";
export * from "./spliceEntry";
export { transformDirectives } from "./transform";
export * from "./types";

export default function transformerDirectives(options: TransformerDirectivesOptions = {}): SourceCodeTransformer {
  return {
    name: "@teacss/directives",
    enforce: options?.enforce,
    idFilter: (id) => cssIdRE.test(id),
    transform: (code, id, ctx) => {
      return transformDirectives(code, ctx.generator, options, id);
    },
  };
}
