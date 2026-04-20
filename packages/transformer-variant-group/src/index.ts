import type { SourceCodeTransformer } from "@teacss/core";
import { parseVariantGroup } from "@teacss/core";

export interface TransformerVariantGroupOptions {
  /**
   * Separators to expand.
   *
   * ```
   * foo-(bar baz) -> foo-bar foo-baz
   *    ^
   *    separator
   * ```
   *
   * You may set it to `[':']` for strictness.
   *
   */
  separators?: (":" | "-")[];
}

export function transformerVariantGroup(options: TransformerVariantGroupOptions = {}): SourceCodeTransformer {
  return {
    name: "@teacss/transformer-variant-group",
    enforce: "pre",
    transform(s) {
      const result = parseVariantGroup(s, options.separators);
      return {
        get highlightAnnotations() {
          return [...result.groupsByOffset.values()].flatMap((group) => group.items);
        },
      };
    },
  };
}
