import type { SourceCodeTransformer } from "@teacss/core";
import { cssIdRE } from "@teacss/core";
import { transformDirectives } from "./transform";
import type { TransformerDirectivesOptions } from "./types";

export * from "./customToTheme";
export * from "./diagnoseCustom";
export * from "./generateEntry";
export * from "./parseEntry";
export * from "./resolvePresets";
export * from "./spliceEntry";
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
