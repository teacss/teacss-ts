import type { CSSObjectInput, CSSValueInput } from "@teacss/core";
import { LAYER_PROPERTIES, symbols } from "@teacss/core";

export type CSSCustomPropertyName = `--${string}`;

export interface DefinePropertyOptions {
  syntax?: string;
  inherits?: boolean;
  initialValue?: string | number;
}

export function defineProperty(property: CSSCustomPropertyName, options: DefinePropertyOptions = {}): CSSValueInput {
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
  if (initialValue != null) value["initial-value"] = initialValue;
  return value;
}
