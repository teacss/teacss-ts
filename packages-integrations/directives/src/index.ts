import { isCssId, type SourceCodeTransformer } from "@teacss/core";
import { transformDirectives } from "./transform";
import type { TransformerDirectivesOptions } from "./types";

export * from "./generateEntry";
export * from "./spliceEntry";
export { transformDirectives } from "./transform";
export * from "./types";

export default function transformerDirectives(options: TransformerDirectivesOptions = {}): SourceCodeTransformer {
  return {
    name: "@teacss/directives",
    enforce: options.enforce,
    idFilter: isCssId,
    transform: (code, id, ctx) => transformDirectives(code, ctx.generator, options, id),
  };
}
