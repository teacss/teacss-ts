import type { Rule } from "@teacss/core";
import { decodeCustomPropertyValue, h } from "@teacss/rule-helpers";
import type { Theme } from "../types";

function variableValue(value: string): string | undefined {
  if (value.startsWith("[")) return decodeCustomPropertyValue(value);
  if (value.startsWith("$")) return h.cssvar(value);
  // Variable fallbacks share the structural guard without normalizing raw text.
  return h.cssvar(`$value|${value}`) == null ? undefined : value;
}

export const bases: Rule<Theme>[] = [
  // variable rules
  [/^\$([\w-]+):(.+)$/, ([, name, value]) => ({ [`--${name}`]: variableValue(value) })],
];
