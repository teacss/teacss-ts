import type { CSSObjectInput, CSSValueInput } from "@teacss/core";
import { LAYER_PROPERTIES, symbols } from "@teacss/core";

export function defineProperty(property: string, options: { syntax?: string; inherits?: boolean; initialValue?: unknown } = {}): CSSValueInput {
  const { syntax = "*", inherits = false, initialValue } = options;

  const value: CSSObjectInput = {
    [symbols.shortcutsNoMerge]: true,
    [symbols.noMerge]: true,
    [symbols.variants]: () => [
      {
        parent: "",
        layer: LAYER_PROPERTIES,
        selector: () => `@property ${property}`,
      },
    ],
    syntax: JSON.stringify(syntax),
    inherits: inherits ? "true" : "false",
  };
  if (initialValue != null) value["initial-value"] = initialValue as keyof CSSObjectInput;
  return value;
}
